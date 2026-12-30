import mongoose from 'mongoose';
import { config } from '../config/env.js';
import {
  getOutboxModel,
  enqueueCrmLead,
  syncOutboxBatch,
} from './crmOutboxClient.js';

export const crmOutboxModel = getOutboxModel(mongoose, 'CrmOutboxEvent');

let retryTimer = null;
let isSyncRunning = false;

export const isCrmConfigured = () =>
  Boolean(config.crm?.baseUrl && config.crm?.apiKey);

/**
 * Safely maps a saved ContactInquiry document + request metadata into the CRM payload shape.
 * Never sends a hardcoded websiteId (CRM identifies Ber Services from X-API-Key).
 */
export const buildCrmLeadPayload = (savedInquiry, { formName, pageUrl, utm } = {}) => {
  const source =
    savedInquiry.type === 'consultation' ? 'consultation_form' : 'contact_form';

  const messageParts = [];
  if (savedInquiry.service) messageParts.push(`Service: ${savedInquiry.service}`);
  if (savedInquiry.company) messageParts.push(`Company: ${savedInquiry.company}`);
  if (savedInquiry.message) messageParts.push(savedInquiry.message);

  const payload = {
    name: savedInquiry.name,
    email: savedInquiry.email,
    phone: savedInquiry.phone,
    message: messageParts.join(' | ') || '',
    source,
    externalLeadId: String(savedInquiry._id),
  };

  if (formName && String(formName).trim()) {
    payload.formName = String(formName).trim().slice(0, 120);
  }
  if (pageUrl && String(pageUrl).trim()) {
    payload.pageUrl = String(pageUrl).trim().slice(0, 500);
  }
  if (utm && typeof utm === 'object' && Object.keys(utm).length > 0) {
    payload.utm = utm;
  }

  return payload;
};

/**
 * Runs one guarded outbox sync batch. Overlapping invocations are safely skipped.
 */
export const runCrmOutboxSync = async () => {
  if (!isCrmConfigured()) {
    return { skipped: true, reason: 'CRM_BASE_URL or CRM_API_KEY not configured' };
  }
  if (mongoose.connection.readyState !== 1) {
    return { skipped: true, reason: 'MongoDB not connected' };
  }
  if (isSyncRunning) {
    return { skipped: true, reason: 'sync_already_in_progress' };
  }

  isSyncRunning = true;
  try {
    const summary = await syncOutboxBatch({
      outboxModel: crmOutboxModel,
      crmBaseUrl: config.crm.baseUrl,
      apiKey: config.crm.apiKey,
    });
    if (summary.processed > 0) {
      console.log(
        `📤 [CRM Sync] processed=${summary.processed} synced=${summary.synced} retried=${summary.retried} failed=${summary.failed}`
      );
      if (summary.failed > 0 || summary.retried > 0) {
        const recentIssues = await crmOutboxModel
          .find({ status: { $in: ['failed', 'pending'] }, lastError: { $ne: '' } })
          .sort({ updatedAt: -1 })
          .limit(3)
          .select('externalLeadId status attempts lastError')
          .lean();
        for (const j of recentIssues) {
          console.warn(
            `   ↳ [CRM Job] lead=${j.externalLeadId} status=${j.status} attempts=${j.attempts} error="${j.lastError}"`
          );
        }
      }
    }
    return summary;
  } catch (err) {
    console.warn('⚠️ [CRM Sync Warning]:', err?.message || err);
    return { processed: 0, synced: 0, retried: 0, failed: 0, error: err?.message || String(err) };
  } finally {
    isSyncRunning = false;
  }
};

/**
 * Enqueues a saved lead into MongoDB outbox and fires an immediate non-blocking sync attempt.
 * Never throws or blocks the visitor's form submission response.
 */
export const enqueueLeadForCrm = async (savedInquiry, reqMeta = {}) => {
  if (!isCrmConfigured()) {
    console.warn('⚠️ [CRM Outbox] CRM_BASE_URL or CRM_API_KEY missing; skipping CRM enqueue.');
    return null;
  }

  try {
    const externalLeadId = String(savedInquiry._id);
    const payload = buildCrmLeadPayload(savedInquiry, reqMeta);
    const job = await enqueueCrmLead(crmOutboxModel, {
      externalLeadId,
      payload,
    });

    // Fire-and-forget immediate delivery attempt; background worker retries on failure
    setImmediate(() => {
      runCrmOutboxSync().catch((err) => {
        console.warn('⚠️ [CRM Immediate Sync Warning]:', err?.message || err);
      });
    });

    return job;
  } catch (err) {
    console.error('❌ [CRM Outbox Enqueue Error]:', err?.message || err);
    return null;
  }
};

/**
 * Starts the 60-second background retry runner for pending CRM outbox jobs.
 */
export const startCrmRetryWorker = (intervalMs = 60 * 1000) => {
  if (!isCrmConfigured()) {
    console.warn(
      '⚠️ [CRM Sync Disabled]: CRM_BASE_URL or CRM_API_KEY is not configured in backend/.env. Skipping CRM retry worker.'
    );
    return null;
  }
  if (retryTimer) return retryTimer;

  retryTimer = setInterval(() => {
    runCrmOutboxSync().catch((err) => {
      console.warn('⚠️ [CRM Retry Worker Warning]:', err?.message || err);
    });
  }, intervalMs);

  if (typeof retryTimer.unref === 'function') {
    retryTimer.unref();
  }

  console.log(`🔁 [CRM Retry Worker] Started (interval: ${Math.round(intervalMs / 1000)}s) -> ${config.crm.baseUrl}`);

  // Run one initial catch-up sweep shortly after boot
  setTimeout(() => {
    runCrmOutboxSync().catch(() => {});
  }, 5000).unref?.();

  return retryTimer;
};

export const stopCrmRetryWorker = () => {
  if (retryTimer) {
    clearInterval(retryTimer);
    retryTimer = null;
  }
};
