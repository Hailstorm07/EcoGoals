/*
  # Seed Default Challenges

  1. Default Challenges
    - Creates a comprehensive set of eco-friendly challenges
    - Covers all categories: waste, energy, transport, food, water, general
    - Various difficulty levels and durations
    - Includes rules, tips, and tags for each challenge

  2. System User
    - Creates a system user to own these challenges
    - Ensures challenges appear as created by "EcoGoals System"
*/

-- Create system user profile for default challenges
INSERT INTO auth.users (
  id,
  email,
  email_confirmed_at,
  created_at,
  updated_at
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  'system@ecogoals.app',
  now(),
  now(),
  now()
) ON CONFLICT (id) DO NOTHING;

INSERT INTO profiles (
  id,
  name,
  avatar,
  level,
  total_points,
  completed_challenges,
  current_streak,
  longest_streak
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  'EcoGoals System',
  '🌍',
  100,
  0,
  0,
  0,
  0
) ON CONFLICT (id) DO NOTHING;

-- Insert default challenges
INSERT INTO challenges (
  title,
  description,
  category,
  difficulty,
  duration,
  points,
  participants,
  trending,
  tags,
  rules,
  tips,
  created_by
) VALUES 
-- WASTE REDUCTION CHALLENGES
(
  'Zero Plastic Week',
  'Eliminate single-use plastics from your daily routine for one week. Discover sustainable alternatives and reduce your plastic footprint.',
  'waste',
  'medium',
  7,
  150,
  2847,
  true,
  ARRAY['plastic-free', 'waste-reduction', 'sustainable', 'reusable'],
  ARRAY[
    'No single-use plastic bags or containers',
    'Bring reusable water bottle and coffee cup',
    'Choose products with minimal plastic packaging',
    'Document your alternatives daily',
    'Share photos of plastic-free alternatives'
  ],
  ARRAY[
    'Prepare by getting reusable bags and containers',
    'Research plastic-free stores in your area',
    'Plan meals that don''t require plastic packaging',
    'Keep reusable items in your car and bag',
    'Look for bulk stores and farmers markets'
  ],
  '00000000-0000-0000-0000-000000000000'
),
(
  'Zero Food Waste Challenge',
  'Eliminate all food waste from your household for one week through smart planning and creative cooking.',
  'waste',
  'medium',
  7,
  180,
  1567,
  true,
  ARRAY['food-waste', 'meal-planning', 'sustainability', 'cooking'],
  ARRAY[
    'Plan all meals in advance',
    'Use all ingredients before they spoil',
    'Compost any unavoidable scraps',
    'Track and document waste prevention',
    'Get creative with leftovers'
  ],
  ARRAY[
    'Do inventory before shopping',
    'Learn proper food storage techniques',
    'Freeze items before they spoil',
    'Use vegetable scraps for broth',
    'Share excess food with neighbors'
  ],
  '00000000-0000-0000-0000-000000000000'
),
(
  'Minimalist Month',
  'Reduce consumption and declutter your life for 30 days. Buy only essentials and donate unused items.',
  'waste',
  'hard',
  30,
  400,
  892,
  false,
  ARRAY['minimalism', 'declutter', 'conscious-consumption', 'donate'],
  ARRAY[
    'Buy only essential items',
    'Donate or sell one item daily',
    'Repair instead of replacing when possible',
    'Avoid impulse purchases',
    'Track all purchases and their necessity'
  ],
  ARRAY[
    'Start with one room at a time',
    'Use the one-in-one-out rule',
    'Wait 24 hours before non-essential purchases',
    'Find local donation centers',
    'Consider borrowing instead of buying'
  ],
  '00000000-0000-0000-0000-000000000000'
),

-- ENERGY CHALLENGES
(
  'Energy Saver Challenge',
  'Reduce home energy consumption by 30% for two weeks through smart habits and efficiency improvements.',
  'energy',
  'hard',
  14,
  300,
  856,
  false,
  ARRAY['energy-saving', 'bills', 'efficiency', 'smart-home'],
  ARRAY[
    'Track daily energy usage',
    'Unplug devices when not in use',
    'Optimize heating and cooling settings',
    'Use energy-efficient practices',
    'Switch to LED bulbs where needed'
  ],
  ARRAY[
    'Get a smart energy monitor',
    'Adjust thermostat by 2-3 degrees',
    'Use power strips to easily cut phantom loads',
    'Close curtains during hot days',
    'Air dry clothes instead of using dryer'
  ],
  '00000000-0000-0000-0000-000000000000'
),
(
  'Solar Power Week',
  'Maximize use of solar energy and natural light for one week. Reduce reliance on grid electricity.',
  'energy',
  'easy',
  7,
  120,
  1234,
  false,
  ARRAY['solar', 'renewable', 'natural-light', 'grid-independence'],
  ARRAY[
    'Use solar chargers for devices when possible',
    'Maximize natural light during day',
    'Time energy-intensive tasks for sunny hours',
    'Avoid using electricity during peak hours',
    'Track solar vs grid energy usage'
  ],
  ARRAY[
    'Open all curtains and blinds during day',
    'Charge devices outside with solar chargers',
    'Do laundry and dishwashing during sunny hours',
    'Use solar garden lights',
    'Consider solar power banks for phones'
  ],
  '00000000-0000-0000-0000-000000000000'
),

-- TRANSPORT CHALLENGES
(
  'Walk & Bike Week',
  'Replace all short car trips with walking or cycling. Discover the joy of active transportation.',
  'transport',
  'easy',
  7,
  120,
  1923,
  true,
  ARRAY['active-transport', 'health', 'carbon-reduction', 'cycling'],
  ARRAY[
    'Walk or bike for trips under 2 miles',
    'Use public transport for longer distances',
    'Track your distance and CO2 saved',
    'Share your routes with friends',
    'Combine errands into one trip'
  ],
  ARRAY[
    'Check bike safety and tire pressure',
    'Plan routes using bike-friendly paths',
    'Start with shorter distances and build up',
    'Invest in good lights and reflective gear',
    'Use bike-sharing programs if available'
  ],
  '00000000-0000-0000-0000-000000000000'
),
(
  'Public Transit Champion',
  'Use only public transportation, walking, and cycling for two weeks. No personal vehicle use.',
  'transport',
  'medium',
  14,
  250,
  743,
  false,
  ARRAY['public-transit', 'urban-mobility', 'carbon-footprint', 'community'],
  ARRAY[
    'Plan routes using public transit apps',
    'Allow extra time for connections',
    'Walk or bike to transit stops',
    'Track money saved on gas and parking',
    'Discover new areas via transit routes'
  ],
  ARRAY[
    'Get monthly transit passes for savings',
    'Download offline maps and schedules',
    'Bring entertainment for longer rides',
    'Use transit time for reading or planning',
    'Connect with other commuters'
  ],
  '00000000-0000-0000-0000-000000000000'
),
(
  'Car-Free Weekend',
  'Go completely car-free for an entire weekend. Explore your neighborhood on foot and by bike.',
  'transport',
  'easy',
  2,
  50,
  2156,
  false,
  ARRAY['car-free', 'weekend', 'local-exploration', 'walking'],
  ARRAY[
    'Plan all activities within walking/biking distance',
    'Use delivery services if needed',
    'Explore local parks and neighborhoods',
    'Visit nearby shops and restaurants',
    'Document your car-free adventures'
  ],
  ARRAY[
    'Plan activities in advance',
    'Group errands in the same area',
    'Discover local businesses you''ve never visited',
    'Use the time to exercise and explore',
    'Invite friends to join your car-free adventure'
  ],
  '00000000-0000-0000-0000-000000000000'
),

-- FOOD CHALLENGES
(
  'Plant-Based Meals',
  'Eat only plant-based meals for 10 days straight. Discover delicious and nutritious plant foods.',
  'food',
  'medium',
  10,
  200,
  3412,
  false,
  ARRAY['plant-based', 'health', 'climate', 'nutrition'],
  ARRAY[
    'All meals must be 100% plant-based',
    'No meat, dairy, or animal products',
    'Share recipes and meal photos',
    'Track nutritional balance',
    'Try at least 3 new plant-based recipes'
  ],
  ARRAY[
    'Stock up on legumes, nuts, and grains',
    'Explore new cuisines and recipes',
    'Consider B12 supplementation',
    'Plan protein-rich meals with beans and lentils',
    'Join plant-based cooking communities online'
  ],
  '00000000-0000-0000-0000-000000000000'
),
(
  'Local Food Week',
  'Eat only locally sourced food for one week. Support local farmers and reduce food miles.',
  'food',
  'medium',
  7,
  160,
  987,
  false,
  ARRAY['local-food', 'farmers-market', 'community', 'seasonal'],
  ARRAY[
    'Shop only at farmers markets and local stores',
    'Choose foods grown within 100 miles',
    'Avoid imported or out-of-season produce',
    'Support local restaurants using local ingredients',
    'Learn about seasonal eating'
  ],
  ARRAY[
    'Research local farmers markets and schedules',
    'Connect with local farms and CSAs',
    'Learn what''s in season in your area',
    'Preserve local foods for later use',
    'Ask restaurants about their sourcing'
  ],
  '00000000-0000-0000-0000-000000000000'
),
(
  'Grow Your Own',
  'Start growing your own food for 30 days. Begin with herbs, sprouts, or easy vegetables.',
  'food',
  'easy',
  30,
  300,
  1456,
  false,
  ARRAY['gardening', 'self-sufficiency', 'herbs', 'vegetables'],
  ARRAY[
    'Start at least 3 different plants',
    'Use organic growing methods',
    'Track growth progress daily',
    'Harvest and use what you grow',
    'Share tips with other growers'
  ],
  ARRAY[
    'Start with easy plants like herbs or lettuce',
    'Use windowsills or balconies for small spaces',
    'Join local gardening groups',
    'Compost kitchen scraps for fertilizer',
    'Save seeds from store-bought vegetables'
  ],
  '00000000-0000-0000-0000-000000000000'
),

-- WATER CHALLENGES
(
  'Water Conservation Week',
  'Reduce water usage by implementing conservation techniques throughout your home.',
  'water',
  'easy',
  7,
  100,
  2134,
  false,
  ARRAY['water-saving', 'conservation', 'bills', 'efficiency'],
  ARRAY[
    'Take shorter showers (max 5 minutes)',
    'Fix any leaks immediately',
    'Use full dishwasher and laundry loads',
    'Collect rainwater for plants',
    'Turn off tap while brushing teeth'
  ],
  ARRAY[
    'Install low-flow showerheads',
    'Use a bucket to catch cold water while shower warms',
    'Water plants in early morning to reduce evaporation',
    'Check for leaks regularly',
    'Use a broom instead of hose for cleaning'
  ],
  '00000000-0000-0000-0000-000000000000'
),
(
  'Rainwater Harvesting',
  'Set up a rainwater collection system and use it for 14 days. Reduce reliance on treated water.',
  'water',
  'medium',
  14,
  220,
  567,
  false,
  ARRAY['rainwater', 'harvesting', 'self-sufficiency', 'gardening'],
  ARRAY[
    'Set up rain collection containers',
    'Use collected water for plants and cleaning',
    'Track amount of water collected',
    'Ensure water is used within a week',
    'Cover containers to prevent mosquitoes'
  ],
  ARRAY[
    'Start with simple buckets or barrels',
    'Position containers under downspouts',
    'Use first-flush diverters for cleaner water',
    'Add screens to keep debris out',
    'Use collected water for non-drinking purposes'
  ],
  '00000000-0000-0000-0000-000000000000'
),

-- GENERAL CHALLENGES
(
  'Digital Detox Weekend',
  'Reduce screen time and digital consumption for a weekend. Reconnect with nature and people.',
  'general',
  'medium',
  2,
  80,
  1789,
  false,
  ARRAY['digital-detox', 'mindfulness', 'nature', 'relationships'],
  ARRAY[
    'Limit screen time to essential use only',
    'Spend time outdoors each day',
    'Engage in face-to-face conversations',
    'Read physical books or magazines',
    'Practice mindfulness or meditation'
  ],
  ARRAY[
    'Plan offline activities in advance',
    'Use analog alarm clocks',
    'Inform friends and family of your detox',
    'Find local events and activities',
    'Use the time for hobbies and creativity'
  ],
  '00000000-0000-0000-0000-000000000000'
),
(
  'Community Action Week',
  'Engage in community environmental activities for one week. Make a local impact.',
  'general',
  'easy',
  7,
  140,
  1023,
  false,
  ARRAY['community', 'volunteering', 'local-impact', 'activism'],
  ARRAY[
    'Participate in local cleanup events',
    'Volunteer with environmental organizations',
    'Organize a neighborhood green initiative',
    'Attend city council meetings about environmental issues',
    'Share environmental information with neighbors'
  ],
  ARRAY[
    'Research local environmental groups',
    'Start with small actions in your neighborhood',
    'Connect with like-minded community members',
    'Use social media to organize events',
    'Document your community impact'
  ],
  '00000000-0000-0000-0000-000000000000'
),
(
  'Eco-Friendly Home Makeover',
  'Transform your home into an eco-friendly space over 21 days. Make sustainable swaps and improvements.',
  'general',
  'hard',
  21,
  350,
  645,
  false,
  ARRAY['home-improvement', 'sustainable-living', 'eco-products', 'efficiency'],
  ARRAY[
    'Replace conventional products with eco-friendly alternatives',
    'Improve insulation and weatherproofing',
    'Switch to non-toxic cleaning products',
    'Add plants for air purification',
    'Optimize lighting and ventilation'
  ],
  ARRAY[
    'Start with one room at a time',
    'Research eco-friendly product alternatives',
    'DIY natural cleaning products',
    'Add houseplants known for air purification',
    'Seal air leaks around windows and doors'
  ],
  '00000000-0000-0000-0000-000000000000'
),
(
  'Green Commute Challenge',
  'Find and use the most sustainable commute option for 10 days. Reduce your transportation footprint.',
  'transport',
  'easy',
  10,
  130,
  1567,
  true,
  ARRAY['commuting', 'sustainable-transport', 'carbon-reduction', 'health'],
  ARRAY[
    'Calculate carbon footprint of different commute options',
    'Try carpooling, public transit, biking, or walking',
    'Track time and cost savings',
    'Combine commute with exercise when possible',
    'Share your green commute tips'
  ],
  ARRAY[
    'Map out different route options',
    'Test routes during off-peak hours first',
    'Find commute buddies for carpooling',
    'Use apps to track carbon savings',
    'Prepare for weather with appropriate gear'
  ],
  '00000000-0000-0000-0000-000000000000'
),
(
  'Sustainable Shopping Spree',
  'Shop only from sustainable and ethical brands for 14 days. Support businesses aligned with your values.',
  'general',
  'medium',
  14,
  200,
  834,
  false,
  ARRAY['ethical-shopping', 'sustainable-brands', 'conscious-consumption', 'values'],
  ARRAY[
    'Research brands'' sustainability practices',
    'Choose products with minimal packaging',
    'Support local and small businesses',
    'Buy only what you need',
    'Share sustainable brand recommendations'
  ],
  ARRAY[
    'Use apps that rate brand sustainability',
    'Read company sustainability reports',
    'Look for certifications like B-Corp or Fair Trade',
    'Consider second-hand options first',
    'Ask brands about their environmental practices'
  ],
  '00000000-0000-0000-0000-000000000000'
);

-- Update participants count for some challenges to make them look more popular
UPDATE challenges 
SET participants = participants + FLOOR(RANDOM() * 500)::integer
WHERE created_by = '00000000-0000-0000-0000-000000000000';

-- Set some challenges as trending
UPDATE challenges 
SET trending = true 
WHERE title IN (
  'Zero Plastic Week', 
  'Zero Food Waste Challenge', 
  'Walk & Bike Week',
  'Green Commute Challenge'
) AND created_by = '00000000-0000-0000-0000-000000000000';