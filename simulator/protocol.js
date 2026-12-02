export const version='0.1';
export function valid(m){return !!m && m.omp===version && typeof m.type==='string' && typeof m.source==='string' && (m.session===null||typeof m.session==='string') && Number.isSafeInteger(m.seq)&&m.seq>=0&&Number.isSafeInteger(m.t_ms)&&m.t_ms>=0&&!!m.payload&&typeof m.payload==='object'&&!Array.isArray(m.payload);}
export function metrics(rpm,direction,revolutions){return {cadence_rpm:rpm,active:rpm>0,direction:rpm===0?'stationary':direction,revolutions,angular_velocity_dps:rpm*6*(direction==='reverse'?-1:1)};}
