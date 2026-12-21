# Security architecture

- Create direct conversations through `public.find_or_create_conversation`; keep direct client INSERT access to `public.conversations` revoked because the existing function validates the caller and creates both participants atomically.
- Scope `public.user_reviews` reads to the reviewer, reviewed user, staff, or reviews involving public profiles and public events; keep this authorization in RLS so direct API calls respect visibility.
- Deny anonymous direct profile reads through RLS, not table-grant revocation: the security-invoker event view needs the existing grants for its left join. Use the public-profile RPCs for anonymous profile displays.
- Scope `public.event_reviews` reads to authenticated authors, staff, and users with access to the associated event; enforce this in RLS so direct API calls cannot bypass visibility.
- Store birth dates and suspension state only in `profile_private`; own-profile code reads it separately and writes only birth_date, while staff suspension writes use a validated SECURITY DEFINER function. This prevents sensitive fields from entering shared profile queries.