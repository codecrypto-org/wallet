import { NextRequest, NextResponse } from 'next/server';
import { MongoClient } from 'mongodb';

const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017';
const client = new MongoClient(uri);

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { transactionId, status, error } = body;
    
    console.log('ChangeStatus API called with:', { transactionId, status, error });
    
    if (!transactionId || !status) {
      return NextResponse.json(
        { error: 'Missing transactionId or status parameter' },
        { status: 400 }
      );
    }

    // Validar que el status sea válido
    const validStatuses = ['completed', 'cancelled', 'failed'];
    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { error: 'Invalid status. Must be: completed, cancelled, or failed' },
        { status: 400 }
      );
    }

    // Conectar a MongoDB
    const db = client.db('ethereum-payment');
    
    // Buscar y actualizar el documento en la colección payment-requests
    const updateData: any = {
      status,
      updatedAt: new Date()
    };

    // Agregar timestamp específico según el estado
    switch (status) {
      case 'completed':
        updateData.completedAt = new Date();
        break;
      case 'cancelled':
        updateData.cancelledAt = new Date();
        break;
      case 'failed':
        updateData.failedAt = new Date();
        if (error) {
          updateData.error = error;
        }
        break;
    }

    console.log('Updating payment-requests with data:', updateData);

    // Buscar por transactionId y actualizar
    const result = await db.collection('payment-requests').updateOne(
      { transactionId: transactionId },
      { $set: updateData }
    );

    console.log('MongoDB update result:', result);

    if (result.matchedCount === 0) {
      console.log(`No payment request found with transactionId: ${transactionId}`);
      return NextResponse.json(
        { error: 'Payment request not found' },
        { status: 404 }
      );
    }

    if (result.modifiedCount === 0) {
      console.log(`Payment request found but no changes made for transactionId: ${transactionId}`);
      return NextResponse.json(
        { error: 'No changes made to payment request' },
        { status: 400 }
      );
    }

    console.log(`Payment request ${transactionId} status successfully updated to: ${status}`);
    
    return NextResponse.json({
      success: true,
      message: `Payment request ${transactionId} status updated to ${status}`,
      transactionId,
      status,
      timestamp: new Date().toISOString(),
      mongodbResult: {
        matchedCount: result.matchedCount,
        modifiedCount: result.modifiedCount
      }
    });

  } catch (error) {
    console.error('Error in changeStatus API:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    );
  }
}
