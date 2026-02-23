/*import { api } from "../../api.js";

export async function render(el){
  const shift = await api("/api/shifts/active");

  if(!shift){
    el.innerHTML = `
      <h3>Buka Shift</h3>
      <input id="openCash" placeholder="Modal awal" />
      <button id="open">Buka Shift</button>
    `;
    open.onclick = async ()=>{
      await api("/api/shifts/open",{
        method:"POST",
        body:JSON.stringify({opening_cash:Number(openCash.value)})
      });
      location.reload();
    };
  }else{
    el.innerHTML = `
      <h3>Shift Aktif</h3>
      <p>Dibuka: ${shift.opened_at}</p>
      <input id="closeCash" placeholder="Uang akhir" />
      <button id="close">Tutup Shift</button>
    `;
    close.onclick = async ()=>{
      await api("/api/shifts/close",{
        method:"POST",
        body:JSON.stringify({closing_cash:Number(closeCash.value)})
      });
      location.reload();
    };
  }
}
*/