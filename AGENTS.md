# Security architecture

- Create direct conversations through `public.find_or_create_conversation`; keep direct client INSERT access to `public.conversations` revoked because the existing function validates the caller and creates both participants atomically.
- Scope `public.user_reviews` reads to the reviewer, reviewed user, staff, or reviews involving public profiles and public events; keep this authorization in RLS so direct API calls respect visibility.