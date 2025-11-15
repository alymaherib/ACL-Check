export default function Spinner({ label="Loading..." }){
  return <div className="card" style={{textAlign:'center'}}><div className="small">⏳ {label}</div></div>;
}
