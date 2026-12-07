import './App.css'
import {Route, Routes} from "react-router";
import AppLayout from "./components/layout/AppLayout.tsx";
import {PageEmployees} from "./pages/PageEmployees.tsx";
import {PageNormsCatalog} from "./pages/PageNormsCatalog.tsx";
import {PageDashboard} from "./pages/PageDashboard.tsx";
import {PageSettings} from './pages/PageSettings.tsx';
import {PagePpeIssuanceStandards} from "./pages/PagePpeIssuanceStandards.tsx";
import {PageOfDepartaments} from "./pages/PageOfDepartaments.tsx";
import {PageWarehouseNomenclature} from "./pages/PageWarehouseNomenclature.tsx";
import {PageWarehouseСounterparties} from "./pages/PageWarehouseСounterparties/PageWarehouseСounterparties.tsx";
import {PagePpeIssuanceStatements} from "./pages/PagePpeIssuanceStatements.tsx";
import {PageGoodsReceiptNotes} from "./pages/PageGoodsReceiptNotes.tsx";
import {PageCreateWarehouseReceipt} from "./pages/PageCreateWarehouseReceipt.tsx";
import {PageEmployeesArchive} from "./pages/PageEmployeesArchive.tsx";
import { PageLogin } from './pages/PageAuth/PageLogin.tsx';
import {PublicRoute} from "./components/Auth/PublicRoute.tsx";
import {PrivateRoute} from "./components/Auth/PrivateRoute.tsx";


function App() {

    return (
        <>
            <Routes>
                {/* Публичные маршруты */}
                <Route element={<PublicRoute />}>
                    <Route path="/login" element={<PageLogin />} />
                </Route>

                {/* Защищённые маршруты */}
                <Route element={<PrivateRoute />}>
                    <Route path="/" element={<AppLayout />}>
                        <Route path="dashboard" element={<PageDashboard />} />
                        <Route path="employees" element={<PageEmployees />} />
                        <Route path="employeesArchive" element={<PageEmployeesArchive />} />
                        <Route path="norms_catalog" element={<PageNormsCatalog />} />
                        <Route path="ppeIssuanceStandards" element={<PagePpeIssuanceStandards />} />
                        <Route path="settings" element={<PageSettings />} />
                        <Route path="divisions" element={<PageOfDepartaments />} />
                        <Route path="warehouse">
                            <Route path="nomenclature" element={<PageWarehouseNomenclature />} />
                            <Route path="counterparties" element={<PageWarehouseСounterparties />} />
                            <Route path="goodsReceiptNotes" element={<PageGoodsReceiptNotes />} />
                            <Route path="goodsReceiptNotes/create" element={<PageCreateWarehouseReceipt />} />
                        </Route>
                        <Route path="ppeIssuanceStatements" element={<PagePpeIssuanceStatements />} />
                    </Route>
                </Route>
            </Routes>
        </>
    )
}

export default App
