/**
 * Sample Usage and Integration Examples
 * This file demonstrates how to use the Food Waste Redistribution System
 */

const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';

// ===== Helper Functions =====

async function makeRequest(method, endpoint, data = null) {
  try {
    const config = {
      method,
      url: `${BASE_URL}${endpoint}`,
      headers: { 'Content-Type': 'application/json' }
    };

    if (data) config.data = data;

    const response = await axios(config);
    return response.data;
  } catch (error) {
    console.error(`Error: ${error.response?.data?.error || error.message}`);
    throw error;
  }
}

// ===== Example Usage =====

async function exampleUsage() {
  try {
    console.log('='.repeat(60));
    console.log('Food Waste Redistribution System - Integration Examples');
    console.log('='.repeat(60));

    // 1. Register a Restaurant
    console.log('\n1. Registering Restaurant...');
    const restaurant = await makeRequest('POST', '/restaurants', {
      name: 'Delicious Diner',
      email: 'diner@example.com',
      phone: '+1-800-DINER-1',
      address: {
        street: '123 Main Street',
        city: 'New York',
        state: 'NY',
        zipCode: '10001',
        country: 'USA'
      },
      location: {
        type: 'Point',
        coordinates: [-73.9857, 40.7484] // [longitude, latitude]
      },
      cuisineTypes: ['American', 'International'],
      operatingHours: { openTime: '06:00', closeTime: '23:00' },
      surplusFoodCategory: ['prepared_meals', 'bakery', 'vegetables']
    });
    console.log(`✓ Restaurant created: ${restaurant.data._id}`);
    const restaurantId = restaurant.data._id;

    // 2. Register an NGO
    console.log('\n2. Registering NGO...');
    const ngo = await makeRequest('POST', '/ngos', {
      name: 'Community Food Bank',
      email: 'foodbank@example.com',
      phone: '+1-800-FOOD-BANK',
      registrationNumber: 'NGO-2024-001',
      address: {
        street: '456 Hope Avenue',
        city: 'New York',
        state: 'NY',
        zipCode: '10002',
        country: 'USA'
      },
      location: {
        type: 'Point',
        coordinates: [-73.9700, 40.7300]
      },
      beneficiaryCount: 1000,
      foodPreferences: ['prepared_meals', 'vegetables', 'fruits'],
      operatingHours: { openTime: '08:00', closeTime: '18:00' },
      storageCapacity: 200,
      maxDeliveryDistance: 50,
      dietaryRequirements: ['vegetarian', 'gluten-free'],
      specialNeeds: ['homeless', 'elderly', 'children']
    });
    console.log(`✓ NGO registered: ${ngo.data._id}`);
    const ngoId = ngo.data._id;

    // 3. Create Food Listing
    console.log('\n3. Creating Food Listing...');
    const now = new Date();
    const expiryTime = new Date(now.getTime() + 4 * 60 * 60 * 1000); // 4 hours from now

    const foodListing = await makeRequest('POST', '/foods', {
      restaurantId,
      category: 'prepared_meals',
      description: 'Grilled chicken with rice - excellent condition',
      quantity: 25,
      unit: 'kg',
      expiryTime: expiryTime.toISOString(),
      availableFrom: new Date().toISOString(),
      nutritionalInfo: {
        calories: 300,
        protein: 35,
        carbs: 40,
        fats: 8
      },
      allergens: ['gluten'],
      dietaryTags: ['protein-rich'],
      condition: 'cooked',
      notes: 'Fresh from today\'s lunch service'
    });
    console.log(`✓ Food listing created: ${foodListing.data._id}`);
    const foodListingId = foodListing.data._id;

    // 4. Get Restaurant Stats
    console.log('\n4. Fetching Restaurant Statistics...');
    const restaurantStats = await makeRequest('GET', `/restaurants/${restaurantId}/stats`);
    console.log(`Restaurant Stats:`, restaurantStats.data);

    // 5. Find Nearby NGOs
    console.log('\n5. Finding Nearby NGOs...');
    const nearbyNGOs = await makeRequest('GET', '/ngos/nearby/-73.9857/40.7484?maxDistance=50');
    console.log(`Found ${nearbyNGOs.data.length} nearby NGOs`);

    // 6. Create Donations (Match food to NGOs)
    console.log('\n6. Creating Donations (Matching)...');
    const donations = await makeRequest('POST', '/donations', {
      foodListingId
    });
    console.log(`✓ Created ${donations.data.length} donation matches`);
    if (donations.data.length > 0) {
      console.log(`  Matching Score: ${donations.data[0].matchingScore}`);
      console.log(`  Distance: ${donations.data[0].distance} km`);
    }

    // 7. Get Active Food Listings
    console.log('\n7. Fetching Active Food Listings...');
    const activeListings = await makeRequest('GET', '/foods?limit=5');
    console.log(`Found ${activeListings.data.length} active listings`);

    // 8. Optimize Routes
    console.log('\n8. Optimizing Delivery Routes...');
    if (donations.data.length > 0) {
      const routes = await makeRequest('POST', '/routes/optimize', {
        donations: donations.data.map(d => d._id),
        algorithm: 'greedy',
        constraints: {
          maxDistance: 100,
          maxTime: 240,
          vehicleCapacity: 50
        }
      });
      console.log(`✓ Created ${routes.data.length} optimized route(s)`);
      if (routes.data.length > 0) {
        const route = routes.data[0];
        console.log(`  Route: ${route.routeName}`);
        console.log(`  Total Distance: ${route.totalDistance} km`);
        console.log(`  Estimated Duration: ${route.estimatedDuration} min`);
        console.log(`  Optimization Score: ${route.optimizationScore}`);
        console.log(`  Total Quantity: ${route.totalQuantity} kg`);
      }
    }

    // 9. Get Dashboard Overview
    console.log('\n9. Fetching Dashboard Overview...');
    const dashboard = await makeRequest('GET', '/dashboard/overview');
    console.log(`Dashboard Summary:`, dashboard.data.summary);

    // 10. Get Impact Metrics
    console.log('\n10. Getting Impact Metrics...');
    const impact = await makeRequest('GET', '/dashboard/impact');
    console.log(`Impact Metrics:`, impact.data);

    // 11. Get Donation Statistics
    console.log('\n11. Fetching Donation Statistics...');
    const donationStats = await makeRequest('GET', '/donations/stats');
    console.log(`Donation Statistics:`, donationStats.data);

    // 12. Get Route Efficiency
    console.log('\n12. Getting Route Efficiency Analysis...');
    const efficiency = await makeRequest('GET', '/dashboard/efficiency');
    console.log(`Route Efficiency:`, efficiency.data);

    console.log('\n' + '='.repeat(60));
    console.log('✓ All examples completed successfully!');
    console.log('='.repeat(60));
  } catch (error) {
    console.error('✗ Error during execution:', error.message);
  }
}

// ===== Workflow Example: Complete Donation Cycle =====

async function completeDonationWorkflow() {
  console.log('\n' + '='.repeat(60));
  console.log('Complete Donation Workflow Example');
  console.log('='.repeat(60));

  try {
    // Step 1: Create food listing
    console.log('\nStep 1: Restaurant lists surplus food...');
    // (Food listing code)

    // Step 2: System matches to NGOs
    console.log('Step 2: System matches to appropriate NGOs...');
    // (Matching code)

    // Step 3: Optimize delivery routes
    console.log('Step 3: Optimizing delivery routes...');
    // (Route optimization code)

    // Step 4: Assign driver and start delivery
    console.log('Step 4: Assigning driver to route...');
    // (Driver assignment code)

    // Step 5: Complete delivery
    console.log('Step 5: Delivery completed...');
    // (Completion code)

    // Step 6: Collect feedback
    console.log('Step 6: Collecting feedback from NGO...');
    // (Feedback code)

    // Step 7: Update statistics
    console.log('Step 7: Updating impact statistics...');
    // (Statistics update)

    console.log('\n✓ Donation workflow completed!');
  } catch (error) {
    console.error('Error:', error.message);
  }
}

// ===== Performance Testing =====

async function performanceTest() {
  console.log('\n' + '='.repeat(60));
  console.log('Performance Test');
  console.log('='.repeat(60));

  const startTime = Date.now();

  try {
    // Create multiple restaurants
    console.log('Creating 5 test restaurants...');
    for (let i = 0; i < 5; i++) {
      await makeRequest('POST', '/restaurants', {
        name: `Test Restaurant ${i}`,
        email: `restaurant${i}@test.com`,
        phone: `+1-800-TEST-${i}`,
        location: {
          type: 'Point',
          coordinates: [-73.9857 + Math.random() * 0.1, 40.7484 + Math.random() * 0.1]
        },
        cuisineTypes: ['Test Cuisine']
      });
    }

    // Create multiple NGOs
    console.log('Creating 5 test NGOs...');
    for (let i = 0; i < 5; i++) {
      await makeRequest('POST', '/ngos', {
        name: `Test NGO ${i}`,
        email: `ngo${i}@test.com`,
        phone: `+1-800-NGO-${i}`,
        location: {
          type: 'Point',
          coordinates: [-73.9857 + Math.random() * 0.1, 40.7484 + Math.random() * 0.1]
        },
        beneficiaryCount: 100
      });
    }

    const endTime = Date.now();
    console.log(`\n✓ Performance test completed in ${(endTime - startTime) / 1000}s`);
  } catch (error) {
    console.error('Error:', error.message);
  }
}

// Export for use in other files
module.exports = {
  exampleUsage,
  completeDonationWorkflow,
  performanceTest,
  makeRequest
};

// Run examples if executed directly
if (require.main === module) {
  exampleUsage().catch(console.error);
}
