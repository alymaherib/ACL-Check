import { NavLink } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import { Roles, Academic } from "../utils/role.js";

export default function Navbar(){
  const { user, logout } = useAuth();
  const link = (to,txt)=> <NavLink to={to} className={({isActive})=> isActive? 'active': ''}>{txt}</NavLink>;
  return (
    <div className="nav">
      <div className="container" style={{display:'flex',gap:12,alignItems:'center',justifyContent:'space-between'}}>
        <div style={{display:'flex',gap:8,alignItems:'center'}}>
          <span style={{fontWeight:900}}>🎓 CampusConnect3</span>
          {!user && (<>
            {link('/','Home')}
            {link('/login','Login')}
            {link('/signup','Sign up')}
            {link('/contact','Contact')}
          </>)}
          {user && (<>
            {Academic.has(user.role) && <>
              {link('/events','Events')}
              {link('/gym','Gym')}
              {link('/registrations','My registrations')}
              {user.role==='student' && link('/courts','Courts')}
            </>}
            {user.role===Roles.VENDOR && <>
              {link('/vendor','Vendor')}
              {link('/vendor/bazaars','Bazaars')}
              {link('/vendor/platform','Platform')}
              {link('/vendor/requests','My requests')}
            </>}
            {user.role===Roles.PROFESSOR && <>
              {link('/prof/workshops/create','Create workshop')}
              {link('/prof/workshops/mine','My workshops')}
              {link('/prof/workshops/edit','Edit workshops')}
            </>}
            {user.role===Roles.EVENT_OFFICE && <>
              {link('/eo','EO')}
              {link('/eo/events','Events manage')}
              {link('/eo/vendor-queue','Vendor queue')}
              {link('/eo/workshops','Workshop queue')}
              {link('/eo/gym','Gym manage')}
              {link('/eo/events/create','Create event')}
            </>}
            {user.role===Roles.ADMIN && <>
              {link('/admin','Admin')}
              {link('/admin/users','Users')}
              {link('/admin/events','Events')}
              {link('/admin/registrations','Registrations')}
              {link('/admin/vendor-queue','Vendor queue')}
              {link('/admin/create-user','Create user')}
            </>}
            {user.role!==Roles.ADMIN && link('/contact','Contact')}
          </>)}
        </div>
        <div>
          {user && <span className="small">Hi, {user.firstName||user.email} <span className="badge">{user.role}</span></span>}
          {user && <button style={{marginLeft:10}} onClick={logout}>Logout</button>}
        </div>
      </div>
    </div>
  );
}
