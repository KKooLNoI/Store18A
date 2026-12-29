import AnnouncementBar from '../components/AnnouncementBar.jsx'
import Navbar from '../components/Navbar.jsx'
import ScrollProgressBar from '../components/ScrollProgressBar.jsx'
import ScrollStage3D from '../components/ScrollStage3D.jsx'
import MarqueeTicker from '../components/MarqueeTicker.jsx'
import FeaturesStrip from '../components/FeaturesStrip.jsx'
import WeeklyMenu from '../components/WeeklyMenu.jsx'
import VeggieSection from '../components/VeggieSection.jsx'
import Testimonials from '../components/Testimonials.jsx'
import Contact from '../components/Contact.jsx'
import Footer from '../components/Footer.jsx'
import FloatingBtn from '../components/FloatingBtn.jsx'
import { useStorefrontCatalog } from '../hooks/useStorefrontCatalog.js'
import { useSmoothScroll } from '../hooks/useSmoothScroll.js'

export default function StorefrontPage() {
  useSmoothScroll(true)
  const { veggieList, menuItems } = useStorefrontCatalog()

  return (
    <>
      <ScrollProgressBar />
      <AnnouncementBar />
      <Navbar />
      <main>
        <ScrollStage3D />
        <MarqueeTicker />
        <FeaturesStrip />
        <WeeklyMenu items={menuItems} />
        <VeggieSection veggies={veggieList} />
        <Testimonials />
        <Contact />
      </main>
      <Footer />
      <FloatingBtn />
    </>
  )
}
