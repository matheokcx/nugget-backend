import { Module } from '@nestjs/common';
import { SummariesModule } from './summaries/summaries.module';
import { SavedContentsModule } from './saved-contents/saved-contents.module';

@Module({
  imports: [SummariesModule, SavedContentsModule],
})
export class ContentModule {}
