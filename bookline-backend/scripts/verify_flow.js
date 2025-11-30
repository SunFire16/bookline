import axios from 'axios';

const API_URL = 'http://localhost:4000';
let token = '';
let businessId = '';
let serviceId = '';
let employeeId = '';

const client = axios.create({
    baseURL: API_URL,
    validateStatus: () => true, // Don't throw on error status
});

async function runTest() {
    console.log('🚀 Starting Verification Flow...\n');

    // 1. Register
    console.log('1. Registering new owner...');
    const email = `owner_${Date.now()}@test.com`;
    const regRes = await client.post('/api/auth/register', {
        full_name: 'Test Owner',
        email,
        password: 'password123',
        role: 'owner'
    });
    console.log(`   Status: ${regRes.status} - ${regRes.data.success ? 'OK' : 'FAIL'}`);
    if (!regRes.data.success) return;

    // 2. Login
    console.log('\n2. Logging in...');
    const loginRes = await client.post('/api/auth/login', {
        email,
        password: 'password123'
    });
    console.log(`   Status: ${loginRes.status} - ${loginRes.data.success ? 'OK' : 'FAIL'}`);
    if (!loginRes.data.success) return;
    token = loginRes.data.data.token;
    client.defaults.headers.common['Authorization'] = `Bearer ${token}`;

    // 3. Create Business
    console.log('\n3. Creating Business...');
    const busRes = await client.post('/api/business', {
        name: 'Test Salon',
        slug: `test-salon-${Date.now()}`,
        type: 'salon',
        phone: '1234567890',
        address: '123 Test St'
    });
    console.log(`   Status: ${busRes.status} - ${busRes.data.success ? 'OK' : 'FAIL'}`);
    if (!busRes.data.success) {
        console.log(busRes.data);
        return;
    }
    businessId = busRes.data.data.id;
    console.log(`   Business ID: ${businessId}`);

    // 4. Create Service
    console.log('\n4. Creating Service...');
    const servRes = await client.post('/api/services', {
        business_id: businessId,
        name: 'Test Haircut',
        price: 25.00,
        duration_min: 30,
        description: 'A test haircut'
    });
    console.log(`   Status: ${servRes.status} - ${servRes.data.success ? 'OK' : 'FAIL'}`);
    if (!servRes.data.success) return;
    serviceId = servRes.data.data.id;

    // 5. Create Employee
    console.log('\n5. Creating Employee...');
    const empRes = await client.post('/api/employees', {
        business_id: businessId,
        name: 'John Barber',
        specialty: 'Cuts'
    });
    console.log(`   Status: ${empRes.status} - ${empRes.data.success ? 'OK' : 'FAIL'}`);
    if (!empRes.data.success) return;
    employeeId = empRes.data.data.id;

    // 6. Create Appointment
    console.log('\n6. Creating Appointment...');
    const startTime = new Date();
    startTime.setHours(startTime.getHours() + 24); // Tomorrow
    const endTime = new Date(startTime.getTime() + 30 * 60000);

    const apptRes = await client.post('/api/appointments', {
        business_id: businessId,
        service_id: serviceId,
        employee_id: employeeId,
        guest_name: 'Guest Client',
        starts_at: startTime.toISOString(),
        ends_at: endTime.toISOString()
    });
    console.log(`   Status: ${apptRes.status} - ${apptRes.data.success ? 'OK' : 'FAIL'}`);
    if (!apptRes.data.success) {
        console.log(apptRes.data);
        return;
    }

    // 7. List Appointments
    console.log('\n7. Listing Appointments...');
    const listRes = await client.get('/api/appointments', {
        params: { business_id: businessId }
    });
    console.log(`   Status: ${listRes.status} - ${listRes.data.success ? 'OK' : 'FAIL'}`);
    console.log(`   Count: ${listRes.data.data.length}`);

    console.log('\n✅ Verification Complete!');
}

runTest().catch(console.error);
