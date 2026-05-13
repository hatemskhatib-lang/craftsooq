
ALTER TABLE public.products
  ADD CONSTRAINT products_artisan_profile_fkey
  FOREIGN KEY (artisan_id) REFERENCES public.profiles(id) ON DELETE CASCADE;

ALTER TABLE public.reviews
  ADD CONSTRAINT reviews_reviewer_profile_fkey
  FOREIGN KEY (reviewer_id) REFERENCES public.profiles(id) ON DELETE CASCADE;
