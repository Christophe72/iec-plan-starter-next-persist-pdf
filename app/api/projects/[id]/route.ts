import { prisma } from '../../../../lib/prisma';
import { NextResponse } from 'next/server';

export async function GET(_: Request, { params }:{ params: Promise<{ id:string }> }){
  const { id } = await params;
  const p = await prisma.project.findUnique({ where:{ id }, include:{ items:true } });
  if(!p) return NextResponse.json({ error:'Not found' }, { status:404 });
  return NextResponse.json(p);
}

export async function PUT(req: Request, { params }:{ params: Promise<{ id:string }> }){
  const { id } = await params;
  const body = await req.json().catch(()=>({ items:[] }));
  const items = Array.isArray(body.items) ? body.items : [];
  await prisma.item.deleteMany({ where:{ projectId: id } });
  await prisma.$transaction(items.map((it:any)=> prisma.item.create({
    data:{
      projectId: id,
      kind: String(it.kind),
      x: Number(it.x)||0,
      y: Number(it.y)||0,
      rot: Number(it.rot)||0,
      label: it.label ? String(it.label) : null,
    }
  })));
  const p = await prisma.project.update({ where:{ id }, data:{}, include:{ items:true } });
  return NextResponse.json(p);
}
