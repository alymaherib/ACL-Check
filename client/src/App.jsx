import { Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import RoleGuard from './components/RoleGuard.jsx';
import { useAuth } from './auth/AuthContext.jsx';
import { Academic, Roles } from './utils/role.js';

// Public
import Home from './pages/Public/Home.jsx';
import Login from './pages/Public/Login.jsx';
import Signup from './pages/Public/Signup.jsx';
import Contact from './pages/Public/Contact.jsx';

// Shared (academics)
import EventsList from './pages/Events/EventsList.jsx';
import EventDetails from './pages/Events/EventDetails.jsx';
import GymPage from './pages/Gym/GymPage.jsx';
import MyRegistrations from './pages/Registrations/MyRegistrations.jsx';
import CourtsPage from './pages/Courts/CourtsPage.jsx';

// Professor
import CreateWorkshop from './pages/Professor/CreateWorkshop.jsx';
import MyWorkshops from './pages/Professor/MyWorkshops.jsx';
import EditWorkshops from './pages/Professor/EditWorkshops.jsx';

// Vendor
import VendorDash from './pages/Vendor/Dashboard.jsx';
import Bazaars from './pages/Vendor/Bazaars.jsx';
import PlatformRequest from './pages/Vendor/PlatformRequest.jsx';
import MyRequests from './pages/Vendor/MyRequests.jsx';

// Admin
import AdminDash from './pages/Admin/Dashboard.jsx';
import Users from './pages/Admin/Users.jsx';
import CreateUser from './pages/Admin/CreateUser.jsx';
import AdminEvents from './pages/Admin/AdminEvents.jsx';
import AdminRegs from './pages/Admin/Registrations.jsx';
import AdminVendorQ from './pages/Admin/VendorQueue.jsx';

// EO
import EODash from './pages/EO/Dashboard.jsx';
import EOCreate from './pages/EO/CreateEvent.jsx';
import EOEvents from './pages/EO/EventsManage.jsx';
import EOVendorQ from './pages/EO/VendorQueue.jsx';
import EOWorkshops from './pages/EO/WorkshopQueue.jsx';
import GymManage from './pages/Gym/GymManage.jsx';

function DevBar(){
  const q = new URLSearchParams(location.search);
  if(q.get('dev')!=='1') return null;
  return <div className="devbar small">DEV ON • all requests logged in server; add <span class="kbd">?dev=1</span> to toggle</div>;
}

export default function App(){
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // Post-login redirect to role dashboards
  if(user && ['/','/login','/signup'].includes(location.pathname)){
    const map = {
      [Roles.STUDENT]:'/events',
      [Roles.STAFF]:'/events',
      [Roles.TA]:'/events',
      [Roles.PROFESSOR]:'/prof/workshops/mine',
      [Roles.VENDOR]:'/vendor',
      [Roles.EVENT_OFFICE]:'/eo',
      [Roles.ADMIN]:'/admin'
    };
    const to = map[user.role] || '/events';
    if(location.pathname!=='/contact') navigate(to, { replace:true });
  }

  return (
    <>
      <Navbar/>
      <div className="container">
        <Routes>
          <Route path="/" element={<Home/>}/>
          <Route path="/login" element={<Login/>}/>
          <Route path="/signup" element={<Signup/>}/>
          <Route path="/contact" element={<Contact/>}/>

          {/* Shared academic */}
          <Route path="/events" element={<RoleGuard allow={[...Academic]}><EventsList/></RoleGuard>}/>
          <Route path="/events/:id" element={<RoleGuard allow={[...Academic, Roles.VENDOR, Roles.EVENT_OFFICE, Roles.ADMIN]}><EventDetails/></RoleGuard>}/>
          <Route path="/gym" element={<RoleGuard allow={[...Academic]}><GymPage/></RoleGuard>}/>
          <Route path="/registrations" element={<RoleGuard allow={[...Academic]}><MyRegistrations/></RoleGuard>}/>
          <Route path="/courts" element={<RoleGuard allow={[Roles.STUDENT]}><CourtsPage/></RoleGuard>}/>

          {/* Professor */}
          <Route path="/prof/workshops/create" element={<RoleGuard allow={[Roles.PROFESSOR]}><CreateWorkshop/></RoleGuard>}/>
          <Route path="/prof/workshops/mine" element={<RoleGuard allow={[Roles.PROFESSOR]}><MyWorkshops/></RoleGuard>}/>
          <Route path="/prof/workshops/edit" element={<RoleGuard allow={[Roles.PROFESSOR]}><EditWorkshops/></RoleGuard>}/>

          {/* Vendor */}
          <Route path="/vendor" element={<RoleGuard allow={[Roles.VENDOR]}><VendorDash/></RoleGuard>}/>
          <Route path="/vendor/bazaars" element={<RoleGuard allow={[Roles.VENDOR]}><Bazaars/></RoleGuard>}/>
          <Route path="/vendor/platform" element={<RoleGuard allow={[Roles.VENDOR]}><PlatformRequest/></RoleGuard>}/>
          <Route path="/vendor/requests" element={<RoleGuard allow={[Roles.VENDOR]}><MyRequests/></RoleGuard>}/>

          {/* Admin */}
          <Route path="/admin" element={<RoleGuard allow={[Roles.ADMIN]}><AdminDash/></RoleGuard>}/>
          <Route path="/admin/users" element={<RoleGuard allow={[Roles.ADMIN]}><Users/></RoleGuard>}/>
          <Route path="/admin/create-user" element={<RoleGuard allow={[Roles.ADMIN]}><CreateUser/></RoleGuard>}/>
          <Route path="/admin/events" element={<RoleGuard allow={[Roles.ADMIN]}><AdminEvents/></RoleGuard>}/>
          <Route path="/admin/registrations" element={<RoleGuard allow={[Roles.ADMIN]}><AdminRegs/></RoleGuard>}/>
          <Route path="/admin/vendor-queue" element={<RoleGuard allow={[Roles.ADMIN]}><AdminVendorQ/></RoleGuard>}/>

          {/* EO */}
          <Route path="/eo" element={<RoleGuard allow={[Roles.EVENT_OFFICE]}><EODash/></RoleGuard>}/>
          <Route path="/eo/events/create" element={<RoleGuard allow={[Roles.EVENT_OFFICE]}><EOCreate/></RoleGuard>}/>
          <Route path="/eo/events" element={<RoleGuard allow={[Roles.EVENT_OFFICE]}><EOEvents/></RoleGuard>}/>
          <Route path="/eo/vendor-queue" element={<RoleGuard allow={[Roles.EVENT_OFFICE]}><EOVendorQ/></RoleGuard>}/>
          <Route path="/eo/workshops" element={<RoleGuard allow={[Roles.EVENT_OFFICE]}><EOWorkshops/></RoleGuard>}/>
          <Route path="/eo/gym" element={<RoleGuard allow={[Roles.EVENT_OFFICE]}><GymManage/></RoleGuard>}/>
        </Routes>
      </div>
      <DevBar/>
    </>
  );
}
