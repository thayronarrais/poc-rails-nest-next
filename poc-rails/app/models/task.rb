class Task < ApplicationRecord
  enum :status, { pending: 0, in_progress: 1, done: 2 }, default: :pending

  validates :title, presence: true, length: { maximum: 255 }
  validates :status, presence: true
end
