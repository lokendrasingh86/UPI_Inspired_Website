import React from "react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const DebugAuth: React.FC = () => {
  const { user } = useAuth();
  
  const localStorageUser = localStorage.getItem('user');
  const localStorageToken = localStorage.getItem('authToken');
  
  const fixRole = () => {
    const userData = JSON.parse(localStorage.getItem('user') || '{}');
    userData.role = 'BANK';
    localStorage.setItem('user', JSON.stringify(userData));
    alert('Role fixed! Please refresh the page.');
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-4xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle>🔍 Debug Auth Info</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="font-semibold mb-2">AuthContext User:</h3>
              <pre className="bg-gray-100 p-4 rounded overflow-auto">
                {JSON.stringify(user, null, 2)}
              </pre>
            </div>
            
            <div>
              <h3 className="font-semibold mb-2">LocalStorage User:</h3>
              <pre className="bg-gray-100 p-4 rounded overflow-auto">
                {localStorageUser || 'null'}
              </pre>
            </div>
            
            <div>
              <h3 className="font-semibold mb-2">LocalStorage Token:</h3>
              <pre className="bg-gray-100 p-4 rounded overflow-auto">
                {localStorageToken ? 'Present ✅' : 'Missing ❌'}
              </pre>
            </div>

            <div>
              <h3 className="font-semibold mb-2">Role Check:</h3>
              <p className="text-lg">
                user?.role = <span className="font-bold">{user?.role || 'undefined'}</span>
              </p>
              <p className="text-sm text-gray-600 mt-1">
                {user?.role === 'BANK' ? '✅ Is BANK' : '❌ Not BANK'}
              </p>
            </div>

            <div className="pt-4 space-x-2">
              <Button onClick={fixRole} variant="destructive">
                🔧 Force Set BANK Role
              </Button>
              <Button onClick={() => window.location.href = '/dashboard'}>
                ← Back to Dashboard
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default DebugAuth;
