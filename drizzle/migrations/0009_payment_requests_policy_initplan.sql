DROP POLICY "Admins can view payment requests" ON public.payment_requests;
CREATE POLICY "Admins can view payment requests" ON public.payment_requests
  FOR SELECT TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));