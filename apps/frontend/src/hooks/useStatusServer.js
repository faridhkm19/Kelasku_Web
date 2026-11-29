import { useEffect, useState } from 'react';
import { getSedangBangun, subscribeSedangBangun } from '../lib/statusServer';

function useStatusServer() {
  const [sedangBangun, setSedangBangun] = useState(getSedangBangun);
  useEffect(() => subscribeSedangBangun(setSedangBangun), []);
  return sedangBangun;
}

export default useStatusServer;
