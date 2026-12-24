import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import './ServicesArchitecture.css';

export default function ServiceBreadcrumb({ items = [] }) {
  return (
    <nav className="svc-bc" aria-label="Breadcrumb">
      <Link to="/">Home</Link>
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <React.Fragment key={item.label || idx}>
            <ChevronRight size={14} className="svc-bc__sep" />
            {!isLast && item.to ? (
              <Link to={item.to}>{item.label}</Link>
            ) : (
              <span className="svc-bc__current">{item.label}</span>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}
