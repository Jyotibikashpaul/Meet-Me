import React from 'react'

function Footer() {
  return (
    <footer className='py-12'>
        <div className='text-center'>
            <p className='text-sm text-muted-foreground'>
                &copy; {new Date().getFullYear()} Meetsy.
                All rights reserved
            </p>
        </div>
    </footer>
  )
}

export default Footer