import React, { useState, useEffect } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, doc, onSnapshot, setDoc } from 'firebase/firestore';

const appId = 'intern-dashboard'; 
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

const initialAuthToken = null; 


const generateUUID = () => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [internData, setInternData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [db, setDb] = useState(null);
  const [auth, setAuth] = useState(null);
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    const initFirebase = async () => {
      try {
        const app = initializeApp(firebaseConfig);
        const firestoreDb = getFirestore(app);
        const firebaseAuth = getAuth(app);
        setDb(firestoreDb);
        setAuth(firebaseAuth);

        if (initialAuthToken) {
          await signInWithCustomToken(firebaseAuth, initialAuthToken);
        } else {
          await signInAnonymously(firebaseAuth);
        }

        onAuthStateChanged(firebaseAuth, (user) => {
          if (user) {
            setUserId(user.uid);
            setIsLoggedIn(true); 
          } else {
            setUserId(generateUUID());
            setIsLoggedIn(false);
          }
          setLoading(false);
        });

      } catch (err) {
        console.error("Error initializing Firebase:", err);
        setError("Failed to initialize the application. Please try again.");
        setLoading(false);
      }
    };

    initFirebase();
  }, []);

  useEffect(() => {
    if (db && userId && isLoggedIn) {
      const internDocRef = doc(db, `artifacts/${appId}/users/${userId}/internData/myIntern`);

      const setupDummyData = async () => {
        try {
          const dummyData = {
            name: "Alex Intern",
            referralCode: "alex2025",
            donationsRaised: Math.floor(Math.random() * 5000) + 1000, // Random donations between 1000 and 6000
          };
          await setDoc(internDocRef, dummyData, { merge: true }); // Use merge to avoid overwriting existing data
        } catch (e) {
          console.error("Error setting dummy data:", e);
        }
      };
      setupDummyData();

      const unsubscribe = onSnapshot(internDocRef, (docSnap) => {
        if (docSnap.exists()) {
          setInternData(docSnap.data());
        } else {
          console.log("No intern data found for this user.");
          setInternData(null);
        }
      }, (err) => {
        console.error("Error fetching intern data:", err);
        setError("Failed to load intern data. Please try again.");
      });

      return () => unsubscribe();
    }
  }, [db, userId, isLoggedIn]); 

  const handleLogin = () => {
  
    setIsLoggedIn(true);
  };

  const LoginPage = () => (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-purple-600 to-blue-500 p-4">
      <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md text-center transform transition-all duration-300 hover:scale-105">
        <h2 className="text-4xl font-extrabold text-gray-800 mb-6 font-inter">Welcome, Intern!</h2>
        <p className="text-gray-600 mb-8 text-lg">Sign in to access your personalized dashboard.</p>
        <div className="space-y-4">
          <input
            type="email"
            placeholder="Email (dummy)"
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-200"
          />
          <input
            type="password"
            placeholder="Password (dummy)"
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-200"
          />
          <button
            onClick={handleLogin}
            className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-300 font-bold text-lg shadow-lg transform transition-all duration-200 hover:translate-y-1"
          >
            Login
          </button>
        </div>
        <p className="mt-6 text-gray-500 text-sm">
          Don't have an account? <a href="#" className="text-blue-600 hover:underline">Sign up (dummy)</a>
        </p>
      </div>
    </div>
  );

  const DashboardPage = () => (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 to-purple-600 p-4 sm:p-6 lg:p-8 flex items-center justify-center">
      <div className="bg-white p-6 sm:p-8 md:p-10 rounded-xl shadow-2xl w-full max-w-4xl transform transition-all duration-300 hover:scale-[1.01]">
        <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-800 mb-8 text-center font-inter">
          Intern Dashboard
        </h1>

        {loading ? (
          <div className="flex justify-center items-center h-48">
            <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-500"></div>
            <p className="ml-4 text-gray-600 text-lg">Loading intern data...</p>
          </div>
        ) : error ? (
          <div className="text-center text-red-500 text-lg py-8">
            <p>{error}</p>
          </div>
        ) : internData ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
            {/* Intern   */}
            <div className="bg-blue-50 p-6 rounded-xl shadow-lg border border-blue-200 transform transition-transform duration-300 hover:scale-105">
              <h2 className="text-2xl font-bold text-blue-700 mb-4 flex items-center">
                <svg className="w-6 h-6 mr-2 text-blue-500" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd"></path></svg>
                Intern Details
              </h2>
              <p className="text-gray-700 text-lg mb-2">
                <span className="font-semibold">Name:</span> {internData.name}
              </p>
              <p className="text-gray-700 text-lg">
                <span className="font-semibold">Referral Code:</span> {internData.referralCode}
              </p>
              <p className="text-sm text-gray-500 mt-2">
                <span className="font-semibold">Your User ID:</span> {userId}
              </p>
            </div>

            <div className="bg-green-50 p-6 rounded-xl shadow-lg border border-green-200 transform transition-transform duration-300 hover:scale-105">
              <h2 className="text-2xl font-bold text-green-700 mb-4 flex items-center">
                <svg className="w-6 h-6 mr-2 text-green-500" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 10a1 1 0 110-2h1a1 1 0 110 2h-1zm-17 0a1 1 0 110-2h1a1 1 0 110 2H0zm2.343-9.343a1 1 0 011.414 0l.707.707a1 1 0 00-1.414 1.414l-.707-.707a1 1 0 010-1.414zm-1.414 10.607a1 1 0 010-1.414l.707-.707a1 1 0 111.414 1.414l-.707.707a1 1 0 01-1.414 0zM10 15a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM15 10a5 5 0 11-10 0 5 5 0 0110 0z" clipRule="evenodd"></path></svg>
                Donations Raised
              </h2>
              <p className="text-gray-800 text-4xl font-extrabold">
                ${internData.donationsRaised.toLocaleString()}
              </p>
              <p className="text-gray-600 text-sm mt-2">Keep up the great work!</p>
            </div>

            <div className="md:col-span-2 bg-yellow-50 p-6 rounded-xl shadow-lg border border-yellow-200 transform transition-transform duration-300 hover:scale-[1.02]">
              <h2 className="text-2xl font-bold text-yellow-700 mb-4 flex items-center">
                <svg className="w-6 h-6 mr-2 text-yellow-500" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M5.5 17a4.5 4.5 0 01-1.44-8.765 4.5 4.5 0 018.302-3.046 3.5 3.5 0 014.504 4.504A4.5 4.5 0 0117 16.5V17h-1.584l-.04-.007a.75.75 0 01-.02-.007l-.044-.002h-.002L15 17h-2.923l-.04-.007a.75.75 0 01-.02-.007l-.044-.002h-.002L12 17H5.5zm.995-1.5H16.5V17H5.5v-.005a.75.75 0 01.995-.005zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd"></path></svg>
                Rewards & Unlockables
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="bg-white p-4 rounded-lg shadow-md border border-gray-200">
                  <h3 className="font-semibold text-gray-800">Bronze Badge</h3>
                  <p className="text-gray-600 text-sm">Achieve $1,000 in donations.</p>
                </div>
                <div className="bg-white p-4 rounded-lg shadow-md border border-gray-200">
                  <h3 className="font-semibold text-gray-800">Silver Certificate</h3>
                  <p className="text-gray-600 text-sm">Achieve $5,000 in donations.</p>
                </div>
                <div className="bg-white p-4 rounded-lg shadow-md border border-gray-200">
                  <h3 className="font-semibold text-gray-800">Golden Trophy</h3>
                  <p className="text-gray-600 text-sm">Achieve $10,000 in donations.</p>
                </div>
                <div className="bg-white p-4 rounded-lg shadow-md border border-gray-200">
                  <h3 className="font-semibold text-gray-800">Exclusive Swag</h3>
                  <p className="text-gray-600 text-sm">Top 10% in referrals.</p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center text-gray-600 text-lg py-8">
            <p>No intern data available. Please try logging in again.</p>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
    
      <script src="https://cdn.tailwindcss.com"></script>
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap" rel="stylesheet" />

      <style>
        {`
          body {
            font-family: 'Inter', sans-serif;
          }
        `}
      </style>

      {isLoggedIn ? <DashboardPage /> : <LoginPage />}
    </>
  );
}

export default App;
