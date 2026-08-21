"""add criterion evaluation results

Revision ID: 47f619994711
Revises: 070fc9cb9756
Create Date: 2026-08-19 13:11:13.752870

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '47f619994711'
down_revision: Union[str, Sequence[str], None] = '070fc9cb9756'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    op.create_table('eval_criterion_results',
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('eval_result_id', sa.Integer(), nullable=False),
    sa.Column('criterion_id', sa.Integer(), nullable=False),
    sa.Column('score', sa.Integer(), nullable=False),
    sa.Column('reason', sa.Text(), nullable=False),
    sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.ForeignKeyConstraint(['criterion_id'], ['eval_criteria.id'], ),
    sa.ForeignKeyConstraint(['eval_result_id'], ['eval_results.id'], ),
    sa.PrimaryKeyConstraint('id'),
    sa.UniqueConstraint('eval_result_id', 'criterion_id', name='uq_eval_criterion_result')
    )


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_table('eval_criterion_results')
