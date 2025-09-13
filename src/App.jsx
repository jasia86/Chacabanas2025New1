import React from 'react'
import { RouterProvider } from 'react-router-dom'
import { router } from './route/router'
import './index.css'
import 'bootstrap/dist/js/bootstrap.bundle.min.js'
import 'react-quill/dist/quill.snow.css';
import 'react-circular-progressbar/dist/styles.css';
import "react-perfect-scrollbar/dist/css/styles.css";
import "react-datepicker/dist/react-datepicker.css";
import "react-datetime/css/react-datetime.css";
import NavigationProvider from './contentApi/navigationProvider';
import SideBarToggleProvider from './contentApi/sideBarToggleProvider';
import ThemeCustomizer from './components/shared/ThemeCustomizer';
import { AuthProvider } from './contentApi/AuthProvider';

const App = () => {
  return (
    <AuthProvider>
      <NavigationProvider>
        <SideBarToggleProvider>
          <RouterProvider router={router} />
        </SideBarToggleProvider>
        <ThemeCustomizer />
      </NavigationProvider>
    </AuthProvider>
  )
}

export default App