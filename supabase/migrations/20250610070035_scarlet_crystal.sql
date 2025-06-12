/*
  # Seed Initial Data

  1. Insert sample challenges
  2. Insert initial badges
  3. Set up demo data
*/

-- Insert sample challenges
INSERT INTO challenges (id, title, description, category, difficulty, duration, points, participants, trending, tags, rules, tips, created_by) VALUES
(
  '550e8400-e29b-41d4-a716-446655440001',
  'Zero Plastic Week',
  'Eliminate single-use plastics from your daily routine for one week',
  'waste',
  'medium',
  7,
  150,
  2847,
  true,
  ARRAY['plastic-free', 'waste-reduction', 'sustainable'],
  ARRAY[
    'No single-use plastic bags or containers',
    'Bring reusable water bottle and coffee cup',
    'Choose products with minimal plastic packaging',
    'Document your alternatives daily'
  ],
  ARRAY[
    'Prepare by getting reusable bags and containers',
    'Research plastic-free stores in your area',
    'Plan meals that don''t require plastic packaging'
  ],
  NULL
),
(
  '550e8400-e29b-41d4-a716-446655440002',
  'Walk & Bike Week',
  'Replace all short car trips with walking or cycling',
  'transport',
  'easy',
  7,
  120,
  1923,
  true,
  ARRAY['active-transport', 'health', 'carbon-reduction'],
  ARRAY[
    'Walk or bike for trips under 2 miles',
    'Use public transport for longer distances',
    'Track your distance and CO2 saved',
    'Share your routes with friends'
  ],
  ARRAY[
    'Check bike safety and tire pressure',
    'Plan routes using bike-friendly paths',
    'Start with shorter distances and build up'
  ],
  NULL
),
(
  '550e8400-e29b-41d4-a716-446655440003',
  'Plant-Based Meals',
  'Eat only plant-based meals for 10 days straight',
  'food',
  'medium',
  10,
  200,
  3412,
  false,
  ARRAY['plant-based', 'health', 'climate'],
  ARRAY[
    'All meals must be 100% plant-based',
    'No meat, dairy, or animal products',
    'Share recipes and meal photos',
    'Track nutritional balance'
  ],
  ARRAY[
    'Stock up on legumes, nuts, and grains',
    'Explore new cuisines and recipes',
    'Consider B12 supplementation'
  ],
  NULL
),
(
  '550e8400-e29b-41d4-a716-446655440004',
  'Energy Saver Challenge',
  'Reduce home energy consumption by 30% for two weeks',
  'energy',
  'hard',
  14,
  300,
  856,
  false,
  ARRAY['energy-saving', 'bills', 'efficiency'],
  ARRAY[
    'Track daily energy usage',
    'Unplug devices when not in use',
    'Optimize heating and cooling',
    'Use energy-efficient practices'
  ],
  ARRAY[
    'Get a smart energy monitor',
    'Switch to LED bulbs',
    'Adjust thermostat by 2-3 degrees'
  ],
  NULL
),
(
  '550e8400-e29b-41d4-a716-446655440005',
  'Zero Food Waste',
  'Eliminate all food waste from your household for one week',
  'food',
  'medium',
  7,
  180,
  1567,
  true,
  ARRAY['food-waste', 'meal-planning', 'sustainability'],
  ARRAY[
    'Plan all meals in advance',
    'Use all ingredients before they spoil',
    'Compost any unavoidable scraps',
    'Track and document waste prevention'
  ],
  ARRAY[
    'Do inventory before shopping',
    'Learn proper food storage techniques',
    'Get creative with leftovers'
  ],
  NULL
),
(
  '550e8400-e29b-41d4-a716-446655440006',
  'Water Conservation Week',
  'Reduce water usage by implementing conservation techniques',
  'water',
  'easy',
  7,
  100,
  2134,
  false,
  ARRAY['water-saving', 'conservation', 'bills'],
  ARRAY[
    'Take shorter showers (max 5 minutes)',
    'Fix any leaks immediately',
    'Use full dishwasher and laundry loads',
    'Collect rainwater for plants'
  ],
  ARRAY[
    'Install low-flow showerheads',
    'Use a bucket to catch cold water',
    'Water plants in early morning'
  ],
  NULL
);

-- Insert initial badges
INSERT INTO badges (id, name, description, icon, criteria) VALUES
(
  '660e8400-e29b-41d4-a716-446655440001',
  'First Steps',
  'Completed your first challenge',
  '👶',
  '{"type": "challenges_completed", "count": 1}'
),
(
  '660e8400-e29b-41d4-a716-446655440002',
  'Week Warrior',
  'Maintained a 7-day streak',
  '🏆',
  '{"type": "streak", "days": 7}'
),
(
  '660e8400-e29b-41d4-a716-446655440003',
  'Plastic Fighter',
  'Completed Zero Plastic Week',
  '♻️',
  '{"type": "specific_challenge", "challenge_id": "550e8400-e29b-41d4-a716-446655440001"}'
),
(
  '660e8400-e29b-41d4-a716-446655440004',
  'Green Commuter',
  'Completed Walk & Bike Week',
  '🚴',
  '{"type": "specific_challenge", "challenge_id": "550e8400-e29b-41d4-a716-446655440002"}'
),
(
  '660e8400-e29b-41d4-a716-446655440005',
  'Social Eco',
  'Invited 10 friends to EcoGoals',
  '👥',
  '{"type": "friends_invited", "count": 10}'
),
(
  '660e8400-e29b-41d4-a716-446655440006',
  'Green Pioneer',
  'Created your first challenge',
  '🌱',
  '{"type": "challenges_created", "count": 1}'
);