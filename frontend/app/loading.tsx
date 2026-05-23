/**
 * Author: Devansh Khare
 * Date: 16-August-2024
 */
import Loader from '@/components/shared/Loader'
import React from 'react'

const Loading = () => {
  return (
    <div className="flex justify-center items-center h-full relative">
      <Loader />
    </div>
  )
}

export default Loading