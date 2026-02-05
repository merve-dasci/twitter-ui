import { useNavigate } from "react-router-dom";
function Header() {
   const navigate = useNavigate();
   const username = localStorage.getItem("username");


     const logout = () => {
       localStorage.removeItem("username");
       navigate("/login");
     };
 return (
   <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
     <h1 className="text-xl font-bold">Home</h1>
     <div className="flex items-center gap-2 text-sm text-white/80">
       <span>👤</span>
       <span>{username || "Guest"}</span>
     </div>

     <button
       onClick={logout}
       className="rounded-full bg-white/10 px-4 py-2 text-sm hover:bg-white/20 transition"
     >
       Çıkış
     </button>
   </div>
 );
}

export default Header;
