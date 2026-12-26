-- The hosts a creator's site is allowed to be loaded from, one row each.
--
-- Not a match against sites.domain, which holds a single name. A creator who
-- asked for www and the bare domain needs both to work, and the browser sends
-- whichever one the visitor typed: with one column, the www visitor is
-- refused on a site we agreed to serve at www. Folding "www." away to paper
-- over that is suffix matching wearing a different hat, and suffix matching
-- on an origin is how one domain ends up trusted because another one ends
-- with the same letters.
--
-- `domain` repeats what the host was proved under on purpose. The allowlist
-- joins on slug AND domain, so clearing a proof, changing the domain, or
-- losing it at the weekly re-check stops every host of that domain at once.
-- Without it there would be a second thing to remember to clean up, and the
-- failure of forgetting is a stranger's domain still being an allowed origin.
CREATE TABLE IF NOT EXISTS site_hosts (
  slug TEXT NOT NULL,
  -- The name in sites.domain at the time these hosts were ticked.
  domain TEXT NOT NULL,
  -- Lower case, no port, no trailing dot, already punycode. Exactly the
  -- string an Origin header's host must equal.
  host TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (host)
);

-- The lookup is by host alone, which the primary key already serves. This one
-- is for the other direction: showing or replacing a site's hosts.
CREATE INDEX IF NOT EXISTS idx_site_hosts_slug ON site_hosts (slug, domain);
