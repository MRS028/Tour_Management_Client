import { useEffect } from "react"
import { Outlet, useLocation } from "react-router"
import CommonLayout from "./components/layout/commonLayout"
import Navbar from "./components/Navbar"
import Footer from "./components/layout/Footer"
import { ChatWidget } from "./components/assistant/chat-widget"
import { cn } from "./lib/utils"

function App() {
  const { pathname, hash } = useLocation()
  // the home hero sits under the transparent navbar; other pages start below it
  const fullBleed = pathname === "/"

  // start each page at the top, unless the link targets a section (#faq etc.)
  useEffect(() => {
    if (!hash) window.scrollTo({ top: 0 })
  }, [pathname, hash])

  return (
    <CommonLayout>
      <Navbar />
      <main className={cn("min-h-screen", !fullBleed && "pt-16")}>
        <Outlet />
      </main>
      <Footer />
      <ChatWidget />
    </CommonLayout>
  )
}

export default App
