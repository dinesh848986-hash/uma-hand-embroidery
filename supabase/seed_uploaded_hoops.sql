-- =============================================================================
-- Uma Hand Embroidery — Batch Seed for Uploaded Gallery Photos (with Fair Prices)
-- =============================================================================
-- Run this script once in Supabase Dashboard -> SQL Editor to:
--   1. Upgrade public.hoops CHECK constraints & add price column
--   2. Migrate any legacy category/status names
--   3. Insert all 7 unique analyzed embroidery photos with fair INR prices
--      (duplicate square handkerchief poster skipped)
-- =============================================================================

-- 1. Add price column if missing
alter table public.hoops
  add column if not exists price numeric(10, 2);

-- 2. Upgrade category constraint
alter table public.hoops drop constraint if exists hoops_category_check;
update public.hoops set category = 'Lotus' where category = 'Lotus & Traditional';
update public.hoops set category = 'Custom Gift' where category = 'Custom Gifts';
alter table public.hoops
  add constraint hoops_category_check
  check (category in ('Floral', 'Lotus', 'Traditional', 'Custom Gift'));

-- 3. Upgrade status constraint
alter table public.hoops drop constraint if exists hoops_status_check;
update public.hoops set status = 'Ready' where status = 'Ready / Posted';
alter table public.hoops
  add constraint hoops_status_check
  check (status in ('Idea', 'Tracing', 'Stitching', 'Ready', 'Poster'));

-- 4. Insert the 7 analyzed embroidery pieces (skips duplicates by image_url)
insert into public.hoops (
  title,
  category,
  image_url,
  instagram_reel_url,
  hoop_size,
  fabric_type,
  colors_used,
  description,
  status,
  price,
  featured
)
select v.title, v.category, v.image_url, v.instagram_reel_url, v.hoop_size,
       v.fabric_type, v.colors_used, v.description, v.status, v.price, v.featured
from (values
  (
    'French Knot Lilac Bouquet',
    'Floral',
    'https://uma-hand-embroidery.onrender.com/images/french-knot-lilac-bouquet.jpg',
    null,
    '6-inch wooden hoop',
    'Raw Ivory Cotton Linen',
    'Deep Purple, Royal Blue, Lavender, Dusty Rose, Forest Green',
    'Four lush botanical clusters textured with tightly packed French knots in deep purple, royal blue, lavender, and dusty rose, framed by crisp forest green satin-stitched leaves on raw ivory linen. A joyful outdoor-inspired hoop bursting with tactile depth and woodland charm.',
    'Ready',
    1199.00,
    true
  ),
  (
    'Floral Crown Portrait Hoop',
    'Custom Gift',
    'https://uma-hand-embroidery.onrender.com/images/floral-crown-portrait-hoop.jpg',
    null,
    '7-inch wooden hoop',
    'Warm White Cotton',
    'Terracotta Brown, Floral Rose, Marigold Yellow, Crimson Red, Deep Purple, Emerald Green',
    'An empowering minimalist portrait traced in warm terracotta whipped backstitch, crowned with dimensional blooms in marigold, crimson, deep purple, and rose framed by crisp emerald leaf stitches. An uplifting, gift-ready keepsake celebrating joy, confidence, and handmade artistry.',
    'Ready',
    1599.00,
    true
  ),
  (
    'Crimson & Gold Sunburst Bloom',
    'Floral',
    'https://uma-hand-embroidery.onrender.com/images/crimson-gold-sunburst-bloom.jpg',
    null,
    '6-inch wooden hoop',
    'Raw Ivory Cotton Linen',
    'Crimson Red, Deep Maroon, Royal Purple, Marigold Yellow',
    'A radiant statement bloom stitched with layered crimson and deep maroon long-and-short satin stitch petals, a rich royal purple halo, and a lush marigold-yellow French knot center. Glowing with warmth in natural sunlight, this piece brings bold botanical energy to any corner.',
    'Ready',
    999.00,
    true
  ),
  (
    'Blush Blossom & Berry Hoop',
    'Floral',
    'https://uma-hand-embroidery.onrender.com/images/blush-blossom-berry-hoop.jpg',
    null,
    '6-inch wooden hoop',
    'Raw Ivory Cotton Linen',
    'Floral Rose, Marigold Yellow, Forest Green, Olive Green, Antique Gold, Espresso Brown',
    'A serene, symmetrical five-petal blossom in vibrant rose satin stitch centered with golden French knots, nestled among shaded forest and olive leaf stitches and tiny ochre buds. Calm, warm, and timeless — stitched slowly on natural ivory cotton linen.',
    'Ready',
    849.00,
    false
  ),
  (
    'Floral Acoustic Guitar Hoop',
    'Floral',
    'https://uma-hand-embroidery.onrender.com/images/floral-acoustic-guitar-hoop.jpg',
    null,
    '6-inch wooden hoop',
    'Warm White Cotton',
    'Forest Green, Charcoal Black, Floral Rose, Marigold Yellow',
    'A whimsical music-meets-botanical design where an acoustic guitar silhouette takes shape through playful forest green seed stitches, crisp black backstitch strings, and delicate yellow and rose floral accents. A fresh, light-hearted hoop perfect for music lovers and cozy desk spaces.',
    'Ready',
    699.00,
    false
  ),
  (
    'Royal Navy & Gold Lotus',
    'Lotus',
    'https://uma-hand-embroidery.onrender.com/images/royal-navy-gold-lotus-poster.jpg',
    null,
    '8-inch wooden hoop',
    'Raw Ivory Cotton Linen',
    'Royal Navy, Midnight Blue, Antique Gold, Soft Gold',
    'A striking twelve-frame showcase of our signature geometric lotus hoop stitched in deep royal navy and luminous antique gold satin stitch on natural ivory linen. Bold, regal, and meditative — crafted with crisp leaf-stitch symmetry to honor tradition and patience.',
    'Poster',
    1799.00,
    false
  ),
  (
    'Custom Couple Handkerchief Sale',
    'Custom Gift',
    'https://uma-hand-embroidery.onrender.com/images/custom-couple-handkerchiefs-poster.jpg',
    null,
    '4-inch wooden hoop',
    'Warm White Cotton',
    'Charcoal Black, Crimson Red',
    'A curated showcase of personalized white cotton handkerchiefs featuring infinity couple initials, interlocking hearts, a sweet bear duo, and a cozy silhouette stitched in crisp backstitch and satin stitch. Made as thoughtful pocket-sized keepsakes for anniversaries, weddings, and everyday gifting.',
    'Poster',
    399.00,
    false
  )
) as v(
  title,
  category,
  image_url,
  instagram_reel_url,
  hoop_size,
  fabric_type,
  colors_used,
  description,
  status,
  price,
  featured
)
where not exists (
  select 1 from public.hoops existing where existing.image_url = v.image_url
);

-- 5. If you already inserted these 7 rows earlier without prices, update them:
update public.hoops set price = 1199.00 where image_url like '%french-knot-lilac-bouquet.jpg' and price is null;
update public.hoops set price = 1599.00 where image_url like '%floral-crown-portrait-hoop.jpg' and price is null;
update public.hoops set price = 999.00  where image_url like '%crimson-gold-sunburst-bloom.jpg' and price is null;
update public.hoops set price = 849.00  where image_url like '%blush-blossom-berry-hoop.jpg' and price is null;
update public.hoops set price = 699.00  where image_url like '%floral-acoustic-guitar-hoop.jpg' and price is null;
update public.hoops set price = 1799.00 where image_url like '%royal-navy-gold-lotus-poster.jpg' and price is null;
update public.hoops set price = 399.00  where image_url like '%custom-couple-handkerchiefs-poster.jpg' and price is null;
