import { prisma } from '../../../lib/prisma';
import { NextResponse } from 'next/server';

export async function GET(){
  const list = await prisma.project.findMany({ select: { id:true, name:true, updatedAt:true }, orderBy:{ updatedAt: 'desc' }});
  return NextResponse.json(list);
}

export async function POST(req: Request){
  const body = await req.json().catch(()=>({}));
  const name = typeof body?.name === 'string' && body.name.trim() ? body.name.trim() : 'Nouveau plan';
  const p = await prisma.project.create({ data:{ name } });
  return NextResponse.json(p, { status:201 });
}
