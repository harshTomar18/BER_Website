/**
 * Drop-in CRM Outbox & Retry Client for connected Node.js + MongoDB website backends (ESM).
 * Adapted from Sales_CRM/integrations-sdk/crmOutboxClient.js.
 * NEVER import this module into React frontend code.
 *
 * Flow:
 * 1. Your website saves the lead to its OWN MongoDB database first.
 * 2. Call `enqueueCrmLead(outboxModel, { externalLeadId, payload })`.
 * 3. Call `syncOutboxBatch({ outboxModel, crmBaseUrl, apiKey })` immediately or from a cron/worker.
 * 4. If CRM is down, times out, or returns 5xx/429, the record stays `pending` with exponential backoff
 *    and is retried safely using `Idempotency-Key: externalLeadId`.
 */

export function createOutboxSchema(mongoose) {
  const schema = new mongoose.Schema(
    {
      externalLeadId: { type: String, required: true, unique: true, index: true },
      idempotencyKey: { type: String, required: true, unique: true },
      payload: { type: mongoose.Schema.Types.Mixed, required: true },
      status: {
        type: String,
        enum: ['pending', 'processing', 'synced', 'failed'],
        default: 'pending',
        index: true,
      },
      attempts: { type: Number, default: 0 },
      maxAttempts: { type: Number, default: 10 },
      nextAttemptAt: { type: Date, default: Date.now, index: true },
      lastError: { type: String, default: '' },
      crmLeadId: { type: String, default: null },
      syncedAt: { type: Date, default: null },
    },
    { timestamps: true }
  );
  schema.index({ status: 1, nextAttemptAt: 1 });
  return schema;
}

export function getOutboxModel(mongoose, modelName = 'CrmOutboxEvent') {
  return mongoose.models[modelName] || mongoose.model(modelName, createOutboxSchema(mongoose));
}

export function computeBackoffMs(attempts, baseDelayMs = 30000, maxDelayMs = 3600000) {
  const delay = baseDelayMs * Math.pow(2, Math.max(0, attempts - 1));
  return Math.min(delay, maxDelayMs);
}

export async function enqueueCrmLead(outboxModel, { externalLeadId, payload, maxAttempts = 10 }) {
  if (!externalLeadId) throw new Error('externalLeadId is required for idempotent CRM sync');
  const idempotencyKey = String(externalLeadId);
  return outboxModel.findOneAndUpdate(
    { externalLeadId: idempotencyKey },
    {
      $setOnInsert: {
        externalLeadId: idempotencyKey,
        idempotencyKey,
        payload: { ...payload, externalLeadId: idempotencyKey },
        status: 'pending',
        attempts: 0,
        maxAttempts,
        nextAttemptAt: new Date(),
      },
    },
    { returnDocument: 'after', upsert: true }
  );
}

export async function syncOutboxBatch({
  outboxModel,
  crmBaseUrl,
  apiKey,
  batchSize = 20,
  timeoutMs = 10000,
  baseDelayMs = 30000,
  fetchImpl = globalThis.fetch,
}) {
  if (!crmBaseUrl || !apiKey) {
    throw new Error('crmBaseUrl and apiKey are required');
  }
  const endpoint = `${String(crmBaseUrl).replace(/\/+$/, '')}/api/v1/integrations/leads`;
  const summary = { processed: 0, synced: 0, retried: 0, failed: 0 };

  for (let i = 0; i < batchSize; i += 1) {
    const job = await outboxModel.findOneAndUpdate(
      { status: 'pending', nextAttemptAt: { $lte: new Date() } },
      { $set: { status: 'processing' }, $inc: { attempts: 1 } },
      { returnDocument: 'after', sort: { nextAttemptAt: 1, createdAt: 1 } }
    );
    if (!job) break;
    summary.processed += 1;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const res = await fetchImpl(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': apiKey,
          'Idempotency-Key': job.idempotencyKey,
        },
        body: JSON.stringify(job.payload),
        signal: controller.signal,
      });

      const body = await res.json().catch(() => ({}));

      if (res.ok && body.success) {
        job.status = 'synced';
        job.crmLeadId = body.data?.leadId ? String(body.data.leadId) : null;
        job.syncedAt = new Date();
        job.lastError = '';
        await job.save();
        summary.synced += 1;
        continue;
      }

      // Retryable: 408 timeout, 429 rate limited, 5xx server error
      const isRetryable = res.status === 408 || res.status === 429 || res.status >= 500;
      const errMsg = body.message || `HTTP ${res.status}`;

      if (isRetryable && job.attempts < job.maxAttempts) {
        job.status = 'pending';
        job.lastError = errMsg;
        job.nextAttemptAt = new Date(Date.now() + computeBackoffMs(job.attempts, baseDelayMs));
        await job.save();
        summary.retried += 1;
      } else {
        job.status = 'failed';
        job.lastError = errMsg;
        await job.save();
        summary.failed += 1;
      }
    } catch (err) {
      const errMsg = err?.name === 'AbortError' ? 'Request timed out' : String(err?.message || err);
      if (job.attempts < job.maxAttempts) {
        job.status = 'pending';
        job.lastError = errMsg;
        job.nextAttemptAt = new Date(Date.now() + computeBackoffMs(job.attempts, baseDelayMs));
        await job.save();
        summary.retried += 1;
      } else {
        job.status = 'failed';
        job.lastError = errMsg;
        await job.save();
        summary.failed += 1;
      }
    } finally {
      clearTimeout(timer);
    }
  }

  return summary;
}
