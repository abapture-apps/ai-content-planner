import { NextApiRequest, NextApiResponse } from 'next'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '../auth/[...nextauth]'
import { prisma } from '@/lib/prisma'

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const session = await getServerSession(req, res, authOptions)

  if (!session?.user?.id) {
    return res.status(401).json({ message: 'Unauthorized' })
  }

  try {
    if (req.method === 'GET') {
      const subscription = await prisma.subscription.findUnique({
        where: { userId: session.user.id }
      })

      return res.status(200).json({ subscription })
    }

    return res.status(405).json({ message: 'Method not allowed' })
  } catch (error) {
    console.error('Subscription API error:', error)
    return res.status(500).json({ message: 'Internal server error' })
  }
}
