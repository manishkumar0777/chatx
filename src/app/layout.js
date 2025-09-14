
import './globals.css'

const Layout = ({children}) => {
  return (
    <html>
      <body>
        <div  className='bg-gradient-to-b from-gray-950 to-gray-800 min-h-screen'>
          {children}
        </div>
      </body>
    </html>
  )
}

export default Layout