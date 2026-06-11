import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function POST(request: Request) {
  try {
    const tasks = await request.json();
    const filePath = path.join(process.cwd(), 'src', 'data', 'tasks.json');
    
    // Validate it's an array
    if (!Array.isArray(tasks)) {
      return NextResponse.json({ error: 'Expected an array of tasks' }, { status: 400 });
    }

    fs.writeFileSync(filePath, JSON.stringify(tasks, null, 2));

    return NextResponse.json({ success: true, message: 'Tasks updated successfully', count: tasks.length });
  } catch (error) {
    console.error('Error writing tasks:', error);
    return NextResponse.json({ error: 'Failed to update tasks' }, { status: 500 });
  }
}

export async function GET() {
  try {
    const filePath = path.join(process.cwd(), 'src', 'data', 'tasks.json');
    const data = fs.readFileSync(filePath, 'utf8');
    const tasks = JSON.parse(data);
    return NextResponse.json(tasks);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to read tasks' }, { status: 500 });
  }
}
