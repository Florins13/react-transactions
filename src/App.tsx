import { Navigate, NavLink, Outlet, Route, Routes } from 'react-router'
import './App.css'
import Transaction from './examples/basic/Transactions'
import ReduxExample from './examples/state-management/ReduxExample'
import TanStackList from './examples/tanstack-query/TransactionList'
import TanStackDetail from './examples/tanstack-query/TransactionDetail'

function Layout() {
  return (
    <>
      <nav>
        <NavLink to="/basic">Basic fetch</NavLink> |{' '}
        <NavLink to="/tan-stack">TanStack Query</NavLink> |{' '}
        <NavLink to="/redux">Redux</NavLink>
      </nav>
      <main>
        <br></br>
        <Outlet />
      </main>
    </>
  )
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Navigate to="/basic" replace />} />
        <Route path="basic" element={<Transaction />} />
        <Route path="tan-stack" element={<TanStackList />} />
        <Route path="tan-stack/:id" element={<TanStackDetail />} />
        <Route path="redux" element={<ReduxExample />} />
        <Route path="*" element={<p>Page not found</p>} />
      </Route>
    </Routes>
  )
}
