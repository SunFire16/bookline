import axios from 'axios';

const testLogin = async () => {
    try {
        console.log('🧪 Testing login endpoint...');
        const response = await axios.post('http://localhost:4000/api/auth/login', {
            email: 'admin@bookline.com',
            password: 'password123'
        });

        console.log('✅ Login successful!');
        console.log('Response:', JSON.stringify(response.data, null, 2));
    } catch (error) {
        console.log('❌ Login failed');
        console.log('Status:', error.response?.status);
        console.log('Data:', error.response?.data);
        console.log('Error:', error.message);
    }
};

testLogin();
