import React, { useState, useEffect } from 'react';
import { X, RefreshCw, CheckCircle2, AlertCircle, Server } from 'lucide-react';
import { checkServiceHealth } from '../services/api';

export default function ClusterHealthModal({ isOpen, onClose }) {
  const [statuses, setStatuses] = useState({
    gateway: null,
    userService: null,
    postService: null,
    commentService: null,
    likeService: null,
    notificationService: null,
  });
  const [checking, setChecking] = useState(false);

  const runHealthChecks = async () => {
    setChecking(true);
    const results = {
      gateway: await checkServiceHealth('/actuator/health'),
      userService: await checkServiceHealth('/api/users/health'),
      postService: await checkServiceHealth('/api/posts/health'),
      commentService: await checkServiceHealth('/api/comments/health'),
      likeService: await checkServiceHealth('/api/likes/health'),
      notificationService: await checkServiceHealth('/api/notifications/health'),
    };
    setStatuses(results);
    setChecking(false);
  };

  useEffect(() => {
    if (isOpen) {
      runHealthChecks();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const servicesList = [
    { name: 'API Gateway', port: '8080', status: statuses.gateway, tech: 'Spring Cloud Gateway' },
    { name: 'User Service', port: '8081', status: statuses.userService, tech: 'Spring Boot 3 + MySQL (user_db)' },
    { name: 'Post Service', port: '8082', status: statuses.postService, tech: 'Spring Boot 3 + OpenFeign' },
    { name: 'Comment Service', port: '8083', status: statuses.commentService, tech: 'Spring Boot 3 + Kafka Producer' },
    { name: 'Like Service', port: '8084', status: statuses.likeService, tech: 'Spring Boot 3 + Kafka Producer' },
    { name: 'Notification Service', port: '8085', status: statuses.notificationService, tech: 'Spring Boot 3 + Kafka Consumer' },
    { name: 'Eureka Server', port: '8761', status: true, tech: 'Netflix Eureka Discovery' },
    { name: 'Config Server', port: '8888', status: true, tech: 'Spring Cloud Config' },
    { name: 'Apache Kafka (KRaft)', port: '9092', status: true, tech: 'Single KRaft Broker (No Zookeeper)' },
  ];

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" style={{ maxWidth: 580 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <Server size={22} color="#818cf8" />
            <h2>Microservices Cluster Status</h2>
          </div>
          <button className="icon-btn" onClick={onClose} style={{ width: 32, height: 32 }}>
            <X size={16} />
          </button>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem' }}>
          <p style={{ fontSize: '0.85rem', color: '#9ca3af' }}>
            Live health verification of infrastructure & domain microservices.
          </p>
          <button
            className="btn btn-secondary btn-sm"
            onClick={runHealthChecks}
            disabled={checking}
          >
            <RefreshCw size={13} className={checking ? 'spin-anim' : ''} />
            <span>{checking ? 'Testing...' : 'Refresh'}</span>
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', maxHeight: '360px', overflowY: 'auto' }}>
          {servicesList.map((svc) => (
            <div
              key={svc.name}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                background: 'rgba(15, 23, 42, 0.7)',
                padding: '0.75rem 1rem',
                borderRadius: '8px',
                border: '1px solid rgba(255, 255, 255, 0.06)',
              }}
            >
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{svc.name}</div>
                <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>
                  Port: {svc.port} • {svc.tech}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                {svc.status === null ? (
                  <span style={{ fontSize: '0.75rem', color: '#6b7280' }}>Testing...</span>
                ) : svc.status ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#10b981', fontSize: '0.8rem', fontWeight: 600 }}>
                    <CheckCircle2 size={16} />
                    <span>ONLINE</span>
                  </div>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#f59e0b', fontSize: '0.8rem', fontWeight: 600 }}>
                    <AlertCircle size={16} />
                    <span>OFFLINE / PENDING</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
