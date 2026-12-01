import { useState, useEffect, createContext, useContext } from 'react';
import { type ReactNode } from 'react';
import Buttons from './components/buttons';
import Navbar from './components/nav';
import About from './components/about';
import { BrowserRouter, Route, Routes, Navigate, Outlet } from 'react-router-dom';
// import { LuInstagram } from 'react-icons/lu';
// import { FaTelegram } from 'react-icons/fa6';
import { LogOutIcon } from 'lucide-react';
import { API_URL } from './lib/api';
import AuthTelegram from './components/telegramlogin';
import Footer from './components/footer';

function Home() {
  const [TotalIncome, setTotalIncome] = useState<string | number | undefined>();
  const [TotalExpense, setTotalExpense] = useState<string | number | undefined>();
  const { userId } = useContext(AuthContext)
 
  


  const formatCurrency = (value: any, currecyCode = 'IDR', locale = 'id-ID') => {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currecyCode,
    }).format(value)
  }

  async function logout(){
    const res = await fetch(`${API_URL}/auth/logout`, {
      method:'POST', 
      credentials:'include'
    })
    const data = await res.json()
    window.location.reload()
    return data;
    
  }

  useEffect(() => {
    async function total_expenses() {
      const res = await fetch(`${API_URL}/total_expenses`, {
        method:'GET',
        credentials:"include"
      })
      const data = await res.json();
      setTotalExpense(data)
    } total_expenses();
  }, [userId]);

  useEffect(() => {
    async function total_income() {
      const res = await fetch(`${API_URL}/total_income`,{
        method:'GET',
        credentials:"include"
      })
      const data = await res.json();
      setTotalIncome(data);
      formatCurrency(data)
    } total_income();
  }, [userId]);


  return (
    <main className='app_main p-5 '>
      <h1 className='text-2xl'>Transactions History</h1>
      <p>View and manage your transactions via Telegram</p>
      <Buttons />
      <section className='flex flex-col justify-center gap-10 items-center text-center p-3 md:flex-row '>
        <div className='border-l-4 border-l-[#02cf09] w-full md:w-1/2 py-6 px-4 text-2xl text-start font-bold text-[#00000] shadow-sm rounded-lg'>
          <div className='grid grid-rows-3 px-2 '>
            <img src='/increase.svg' className='w-6.25'></img>
            <p className='text-sm text-[#6b6375]'>Total Income</p>
            <label className=''>{formatCurrency(TotalIncome)} </label>
          </div>

        </div>
        <div className='border-l-4 border-l-[#c90502] w-full md:w-1/2  text-2xl py-6 px-4 text-2xl text-start font-bold shadow-sm rounded-lg'>
          <div className='grid grid-rows-3 px-2 '>
            <img src='/decrease.svg' className='w-6.25'></img>
            <p className='text-sm text-[#6b6375]'>Total Expense</p>
            <label className=''>{formatCurrency(TotalExpense)} </label>
          </div>
        </div>
      </section>
      <section className='px-3 py-5 flex justify-end items-end'>
        
        <button onClick={logout} className="bg-red-600 hover:bg-red-700 transition text-white gap-2 flex items-center px-6 py-3 w-fit  rounded-md font-medium shadow-md">
          <LogOutIcon />
          <span>Logout</span>
        </button>
      </section>
      <Footer />
    </main>


  );
}

type AuthState = "checking" | "authed" | "guest";
export const AuthContext = createContext<{ authState: AuthState; userId: string | null }>({
  authState: "checking",
  userId: null,
});

function AuthProvider({ children }: { children: ReactNode }) {
  const [authState, setAuthState] = useState<AuthState>("checking");
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    fetch(`${API_URL}/auth/me`, { credentials: "include" })
      .then(async res => {
        if (res.ok) {
          const data = await res.json();
          setUserId(data.user_id);
          setAuthState("authed");
        } else {
          setAuthState("guest");
        }
      })
      .catch(() => setAuthState("guest"));
  }, []);

  return <AuthContext.Provider value={{authState, userId}}>{children}</AuthContext.Provider>;
}

function ProtectedRoute({ children }: { children: ReactNode }) {
  const {authState} = useContext(AuthContext);
  // if (authState === "checking") return <LoadingSpinner />;
  return authState === "authed" ? children : <Navigate to="/" replace />;
}

function RedirectIfAuthed({ children }: { children: ReactNode }) {
  const {authState} = useContext(AuthContext);
  // if (authState === "checking") return <LoadingSpinner />;
  return authState === "authed" ? <Navigate to="/dashboard" replace /> : children;
}

function PublicLayout(){
  return (
    <>
      <Navbar />
      <Outlet />
    </>
  )
}





export default function Dashboard() {


  return (
    
    <BrowserRouter>
    <AuthProvider>
      <div>
        
        <Routes>
          <Route element={<PublicLayout />}>
          <Route path='/' element={
            <RedirectIfAuthed><AuthTelegram /></RedirectIfAuthed>
          } />
          
          <Route path='/about' element={<About />} />
          </Route>

          <Route path='/dashboard' element={
            <ProtectedRoute><Home /></ProtectedRoute>
          } />
        </Routes>
        
       
      </div>
      </AuthProvider>
    </BrowserRouter>
  )

}
