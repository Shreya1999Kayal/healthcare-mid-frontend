
import React from 'react'

import { RouterProvider } from 'react-router-dom'
import { CssBaseline, ThemeProvider } from '@mui/material'
import theme from './theme/public.theme'
import Routes from './routes/PublicRoutes'
import RoleToaster from './components/common/RoleToaster' // CHANGED: replaces the sonner Toaster import
import ConfirmDialog from './components/common/ConfirmDialog' // CHANGED: replaces the browser confirm box



function App() {

  return (
    <React.Fragment>

      <ThemeProvider theme={theme}>
         <CssBaseline/>  {/*resets browser default styles //to convert mui to normal css */}
      
      <RoleToaster /> {/* CHANGED: toast in the role's colours */}
      <RouterProvider router={Routes}/>
      <ConfirmDialog /> {/* CHANGED: one dialog for all pages */}

      </ThemeProvider>

    </React.Fragment>

  )
}

export default App

