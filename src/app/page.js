import Link from 'next/link'
import React from 'react'


const Home = () => {
  return (
    <div  className='p-8 min-h-screen  items-center justify-center flex flex-col'>
      <h1 className='text-5xl text-gray-300 font-extrabold my-4'>Welcome, to ChatX</h1>
      <Link  
        href='/chat'  
        className='text-2xl bg-blue-900 hover:bg-blue-950 transition-all 
        ease-in-out duration-200 rounded-md text-gray-200 
        p-2 px-6 text-center'
      >
        Go to Chat
      </Link>
    </div>
  )
}

export default Home