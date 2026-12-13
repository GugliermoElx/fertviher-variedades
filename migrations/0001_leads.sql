-- Licensing enquiries captured from the contact form.
CREATE TABLE leads (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  name TEXT NOT NULL,
  company TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  country TEXT NOT NULL,
  hectares REAL NOT NULL,
  party_type TEXT NOT NULL CHECK (party_type IN ('productor', 'vivero', 'comercializadora', 'otro')),
  variety TEXT NOT NULL,
  message TEXT NOT NULL DEFAULT '',
  language TEXT NOT NULL CHECK (language IN ('es', 'en')),
  status TEXT NOT NULL DEFAULT 'nuevo' CHECK (status IN ('nuevo', 'contactado', 'negociando', 'licenciado', 'descartado')),
  followup_3_sent_at TEXT,
  followup_10_sent_at TEXT
);

CREATE INDEX leads_status_created ON leads (status, created_at);
CREATE INDEX leads_email_created ON leads (email, created_at);

-- One row per attempt to send a confirmation, company notice, or follow-up.
CREATE TABLE email_log (
  id TEXT PRIMARY KEY,
  lead_id TEXT,
  kind TEXT NOT NULL,
  to_address TEXT NOT NULL,
  subject TEXT NOT NULL,
  ok INTEGER NOT NULL,
  error TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX email_log_lead ON email_log (lead_id, created_at);
