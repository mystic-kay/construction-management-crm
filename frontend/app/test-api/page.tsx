'use client';

import { useState } from 'react';
import axios from 'axios';

export default function TestApiPage() {
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string>('');

  const testLogin = async () => {
    try {
      setError('');
      setResult(null);

      console.log('Testing API connection to:', process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api');

      const response = await axios.post('http://localhost:8000/api/users/login/', {
        email: 'test@crm.com',
        password: 'Test123456'
      }, {
        headers: {
          'Content-Type': 'application/json',
        }
      });

      console.log('Success!', response.data);
      setResult(response.data);
    } catch (err: any) {
      console.error('Error:', err);
      setError(err.message + ' - ' + JSON.stringify(err.response?.data || {}));
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">API Connection Test</h1>

      <button
        onClick={testLogin}
        className="px-4 py-2 bg-blue-600 text-white rounded"
      >
        Test Login API
      </button>

      {result && (
        <div className="mt-4 p-4 bg-green-100 rounded">
          <h2 className="font-bold">Success!</h2>
          <pre className="mt-2 text-sm">{JSON.stringify(result, null, 2)}</pre>
        </div>
      )}

      {error && (
        <div className="mt-4 p-4 bg-red-100 rounded">
          <h2 className="font-bold">Error:</h2>
          <p className="mt-2 text-sm">{error}</p>
        </div>
      )}
    </div>
  );
}
