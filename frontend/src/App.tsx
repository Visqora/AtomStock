import { Journey } from './components/Journey'
import { AppSection } from './components/AppSection'
import { Footer } from './components/Footer'

export function App() {
  return (
    <>
      <a className="skip" href="#app">
        Skip introduction
      </a>
      <Journey />
      <AppSection />
      <Footer />
    </>
  )
}
