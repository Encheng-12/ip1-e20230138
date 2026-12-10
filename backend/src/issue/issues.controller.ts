import { Body, Controller, Delete, Get, HttpCode, NotFoundException, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { CreateIssueDto } from './dto/create-issue.dto';
import { UpdateIssueDto } from './dto/update-issue.dto';

@Controller('issues')
export class IssuesController {
  private issues: Array<{ id: number; roomId: number; tenantId: number; title: string; category: 'PLUMBING' | 'ELECTRICAL' | 'FURNITURE' | 'OTHER'; description: string; status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' }> = [];
  private nextId = 1;

  @Get()
  findAll() {
    return this.issues;
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    const issue = this.issues.find((item) => item.id === id);
    if (!issue) throw new NotFoundException(`Issue ${id} not found`);
    return issue;
  }

  @Post()
  create(@Body() dto: CreateIssueDto) {
    const issue = { id: this.nextId++, tenantId: 2, status: 'OPEN' as const, ...dto };
    this.issues.push(issue);
    return issue;
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateIssueDto) {
    const issue = this.findOne(id);
    issue.status = dto.status;
    return issue;
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number): void {
    const issue = this.findOne(id);
    this.issues = this.issues.filter((item) => item.id !== issue.id);
  }
}
