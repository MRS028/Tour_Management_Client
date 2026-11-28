import { useEffect } from "react"
import { Outlet, useLocation } from "react-router"
import CommonLayout from "./components/layout/commonLayout"
import Navbar from "./components/Navbar"
import Footer from "./components/layout/Footer"
import { cn } from "./lib/utils"

function App() {
  const { pathname } = useLocation()
  // the home hero sits under the transparent navbar; other pages start below it
  const fullBleed = pathname === "/"

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [pathname])

  return (
    <CommonLayout>
      <Navbar />
      <main className={cn("min-h-screen", !fullBleed && "pt-16")}>
        <Outlet />
      </main>
      <Footer />
    </CommonLayout>
  )
}

export default App
