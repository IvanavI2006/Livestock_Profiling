import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Pigs from './pages/Pigs';
import Health from './pages/Health';
import Vaccinations from './pages/Vaccinations';
import Breeding from './pages/Breeding';
import WeightLog from './pages/WeightLog';

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/pigs" element={<Pigs />} />
          <Route path="/health" element={<Health />} />
          <Route path="/vaccinations" element={<Vaccinations />} />
          <Route path="/breeding" element={<Breeding />} />
          <Route path="/weight-log" element={<WeightLog />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
