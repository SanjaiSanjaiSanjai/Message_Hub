import { LoaderIcon } from 'lucide-react'
import React from 'react'
import { useThemeStore } from '../store/useThemeStore'

const PageLoader = () => {
  const {theme} = useThemeStore();
  return (
    <div className='min-h-screen flex items-center justify-center'>
      <LoaderIcon className='animate-spin size-10 text-primary' data-theme={theme}/>
    </div>
  )
}

export default PageLoader
