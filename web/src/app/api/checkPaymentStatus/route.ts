import { NextRequest, NextResponse } from 'next/server';
import { MongoClient } from 'mongodb';

const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017';
const client = new MongoClient(uri);

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const transactionId = searchParams.get('transactionId');
    
    if (!transactionId) {
      return NextResponse.json(
        { error: 'Missing transactionId parameter' },
        { status: 400 }
      );
    }

    console.log('CheckPaymentStatus API called for transactionId:', transactionId);

    // Conectar a MongoDB
    await client.connect();
    const db = client.db('ethereum-payment');
    
    // Buscar el documento en la colección payment_request
    const paymentRequest = await db.collection('payment-requests').findOne(
      { transactionId: transactionId }
    );

    if (!paymentRequest) {
      console.log(`No payment request found with transactionId: ${transactionId}`);
      return NextResponse.json(
        { error: 'Payment request not found' },
        { status: 404 }
      );
    }

    console.log(`Payment request found for ${transactionId}:`, {
      status: paymentRequest.status,
      from: paymentRequest.from,
      to: paymentRequest.to,
      amount: paymentRequest.amount
    });

    // Retornar la información del payment request
    return NextResponse.json({
      success: true,
      message: 'Payment request status retrieved successfully',
      data: {
        transactionId: paymentRequest.transactionId,
        status: paymentRequest.status,
        from: paymentRequest.from,
        to: paymentRequest.to,
        amount: paymentRequest.amount,
        endpoint: paymentRequest.endpoint,
        createdAt: paymentRequest.createdAt,
        updatedAt: paymentRequest.updatedAt,
        // Campos opcionales que pueden existir
        completedAt: paymentRequest.completedAt,
        cancelledAt: paymentRequest.cancelledAt,
        failedAt: paymentRequest.failedAt,
        error: paymentRequest.error
      }
    });

  } catch (error) {
    console.error('Error in checkPaymentStatus API:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  } finally {
    await client.close();
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { transactionId } = body;
    
    if (!transactionId) {
      return NextResponse.json(
        { error: 'Missing transactionId in request body' },
        { status: 400 }
      );
    }

    console.log('CheckPaymentStatus API called via POST for transactionId:', transactionId);

    // Conectar a MongoDB
    await client.connect();
    const db = client.db('ethereum-payments');
    
    // Buscar el documento en la colección payment_request
    const paymentRequest = await db.collection('payment_request').findOne(
      { transactionId: transactionId }
    );

    if (!paymentRequest) {
      console.log(`No payment request found with transactionId: ${transactionId}`);
      return NextResponse.json(
        { error: 'Payment request not found' },
        { status: 404 }
      );
    }

    console.log(`Payment request found for ${transactionId}:`, {
      status: paymentRequest.status,
      from: paymentRequest.from,
      to: paymentRequest.to,
      amount: paymentRequest.amount
    });

    // Retornar la información del payment request
    return NextResponse.json({
      success: true,
      message: 'Payment request status retrieved successfully',
      data: {
        transactionId: paymentRequest.transactionId,
        status: paymentRequest.status,
        from: paymentRequest.from,
        to: paymentRequest.to,
        amount: paymentRequest.amount,
        endpoint: paymentRequest.endpoint,
        createdAt: paymentRequest.createdAt,
        updatedAt: paymentRequest.updatedAt,
        // Campos opcionales que pueden existir
        completedAt: paymentRequest.completedAt,
        cancelledAt: paymentRequest.cancelledAt,
        failedAt: paymentRequest.failedAt,
        error: paymentRequest.error
      }
    });

  } catch (error) {
    console.error('Error in checkPaymentStatus API:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  } finally {
    await client.close();
  }
}
