import AddAssetPage from "./components/AddAssetPage";
import HoldingsTable from "./components/HoldingsTable";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./Home";
import EditAssetPage from "./components/EditAssestPage";
import News from "./components/NewsComponent/News";
// import Tabs from "./components/Performance";
// import News from "./components/News";

function App() {
  return (
    <>
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/holdings" element={<HoldingsTable />} />
        <Route path="/add-asset" element={<AddAssetPage />} />
        <Route path="/edit-asset/:id" element={<EditAssetPage />} />
        <Route path="/news" element={< News/>} />
        {/* <Route path="/performance" element={<Performance />} /> */}
      </Routes>
    </Router>

    </>
  );
}

export default App;
