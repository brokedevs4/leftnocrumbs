import { Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import LandingPage from './pages/public/LandingPage'
import CustomerLogin from './pages/public/CustomerLogin'
import CustomerSignUp from './pages/public/CustomerSignUp'
import BusinessLogin from './pages/public/BusinessLogin'
import BusinessRegister from './pages/public/BusinessRegister'
import ExploreDeals from './pages/customer/ExploreDeals'
import FoodDetails from './pages/customer/FoodDetails'
import ShoppingCart from './pages/customer/ShoppingCart'
import Checkout from './pages/customer/Checkout'
import MyOrders from './pages/customer/MyOrders'
import CustomerOrderDetails from './pages/customer/CustomerOrderDetails'
import MyFavourites from './pages/customer/MyFavourites'
import CustomerProfile from './pages/customer/CustomerProfile'
import Notifications from './pages/customer/Notifications'
import BusinessShell from './pages/business/BusinessShell'
import BusinessDashboard from './pages/business/BusinessDashboard'
import AddLeftoverFood from './pages/business/AddLeftoverFood'
import MyFoodListings from './pages/business/MyFoodListings'
import BusinessOrders from './pages/business/BusinessOrders'
import BusinessOrderDetails from './pages/business/BusinessOrderDetails'

export default function App(){
  return <Routes>
    <Route path="/" element={<LandingPage/>}/>
    <Route path="/login" element={<CustomerLogin/>}/>
    <Route path="/signup" element={<CustomerSignUp/>}/>
    <Route path="/register" element={<Navigate to="/signup" replace/>}/>
    <Route path="/business/login" element={<BusinessLogin/>}/>
    <Route path="/business/register" element={<BusinessRegister/>}/>
    <Route path="/explore" element={<ExploreDeals/>}/>
    <Route path="/deals/:id" element={<FoodDetails/>}/>
    <Route path="/cart" element={<ProtectedRoute role="customer"><ShoppingCart/></ProtectedRoute>}/>
    <Route path="/checkout" element={<ProtectedRoute role="customer"><Checkout/></ProtectedRoute>}/>
    <Route path="/orders" element={<ProtectedRoute role="customer"><MyOrders/></ProtectedRoute>}/>
    <Route path="/orders/:id" element={<ProtectedRoute role="customer"><CustomerOrderDetails/></ProtectedRoute>}/>
    <Route path="/favourites" element={<ProtectedRoute role="customer"><MyFavourites/></ProtectedRoute>}/>
    <Route path="/profile" element={<ProtectedRoute role="customer"><CustomerProfile/></ProtectedRoute>}/>
    <Route path="/notifications" element={<ProtectedRoute><Notifications/></ProtectedRoute>}/>
    <Route path="/business" element={<ProtectedRoute role="business"><BusinessShell/></ProtectedRoute>}>
      <Route index element={<Navigate to="dashboard" replace/>}/>
      <Route path="dashboard" element={<BusinessDashboard/>}/>
      <Route path="listings/new" element={<AddLeftoverFood/>}/>
      <Route path="listings" element={<MyFoodListings/>}/>
      <Route path="orders" element={<BusinessOrders/>}/>
      <Route path="orders/:id" element={<BusinessOrderDetails/>}/>
    </Route>
    <Route path="*" element={<Navigate to="/" replace/>}/>
  </Routes>
}
