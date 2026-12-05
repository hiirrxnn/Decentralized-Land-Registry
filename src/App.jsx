import { useState, useEffect } from "react";
import { BrowserRouter as Router, Route, Routes, Navigate, Outlet } from "react-router-dom";
import Login from "./Login.jsx";
import RegisterBuyer from "./RegisterBuyer.jsx";
import RegisterSeller from "./RegisterSeller.jsx";
import VantaGlobe from "./views/VantaGlobe.jsx";
import ApproveRequest from "./views/ApproveRequest.jsx";
import AddLand from "./views/AddLand.jsx";
import SellerInfo from "./views/SellerInfo.jsx";
import SellerDashboard from "./views/SellerDashboard.jsx";
import BuyerDashboard from "./views/Dashboard.jsx";
import BuyerProfile from "./views/BuyerProfile.jsx";
import UpdateBuyer from "./views/UpdateBuyer.jsx";
import UpdateSeller from "./views/UpdateSeller.jsx";
import ViewImage from "./views/ViewImage.jsx";
import SellerProfile from "./views/SellerProfile.jsx";
import BuyerInfo from "./views/BuyerInfo.jsx";
import LIDashboard from "./views/LIDashboard.jsx";
import OwnedLands from "./views/OwnedLands.jsx";
import MakePayment from "./views/MakePayment.jsx";
import HelpPage from "./views/NeedHelp.jsx";
import TransactionInfo from "./views/TransactionInfo.jsx";
import ViewLandMap from "./components/ViewLandMap.jsx";
import { WalletProvider, useWallet } from "./contexts/WalletContext.jsx";

// Dashboards need a connected wallet. Without one (e.g. after a page refresh
// before MetaMask is connected) they would spin forever, so send the user
// back to the login page to connect instead. If MetaMask already has an
// authorised account (e.g. right after login), connect it and wait.
function RequireWallet() {
  const { account, loading, provider, connectWallet } = useWallet();
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (loading || account) return;
    let cancelled = false;
    (async () => {
      try {
        const accounts = window.ethereum
          ? await window.ethereum.request({ method: "eth_accounts" })
          : [];
        if (cancelled) return;
        if (accounts && accounts.length > 0 && provider) {
          await connectWallet(provider);
        }
      } catch (e) {
        console.error("Wallet check failed:", e);
      } finally {
        if (!cancelled) setChecked(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loading, account, provider]);

  if (account && !loading) return <Outlet />;
  if (!loading && checked && !account) {
    return <Navigate to="/" replace />;
  }
  return (
    <div className="flex justify-center items-center h-screen">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
    </div>
  );
}

function App() {
  const [count, setCount] = useState(0);

  return (
    <WalletProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="Help" element={<HelpPage />} />
          <Route path="/Vanta" element={<VantaGlobe />} />
          <Route path="/registerbuyer" element={<RegisterBuyer />} />
          <Route path="/registerseller" element={<RegisterSeller />} />

          {/* Seller Routes */}
          <Route path="/sellerdashboard" element={<RequireWallet />}>
            <Route index element={<SellerDashboard />} />
            <Route path="addLand" element={<AddLand />} />
            <Route path="viewImage" element={<ViewImage />} />
            <Route path="viewImage/:landId/map" element={<ViewLandMap />} />
            <Route path="sellerprofile" element={<SellerProfile />} />
            <Route path="approveRequest" element={<ApproveRequest />} />
            <Route path="updateseller" element={<UpdateSeller />} />
          </Route>

          {/* Buyer Routes */}
          <Route path="/buyerdashboard" element={<RequireWallet />}>
            <Route index element={<BuyerDashboard />} />
            <Route path=":landId/map" element={<ViewLandMap />} />
            <Route path="updatebuyer" element={<UpdateBuyer />} />
            <Route path="buyerprofile" element={<BuyerProfile />} />
            <Route path="ownedlands" element={<OwnedLands />} />
            <Route path="makepayment" element={<MakePayment />} />
          </Route>

          {/* Land Inspector Routes */}
          <Route path="/lidashboard" element={<RequireWallet />}>
            <Route index element={<LIDashboard />} />
            <Route path="buyerinfo" element={<BuyerInfo />} />
            <Route path="sellerinfo" element={<SellerInfo />} />
            <Route path="transactioninfo" element={<TransactionInfo />} />
          </Route>
        </Routes>
      </Router>
    </WalletProvider>
  );
}

export default App;
