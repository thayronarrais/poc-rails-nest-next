class CreateTasks < ActiveRecord::Migration[8.1]
  def change
    create_table :tasks do |t|
      t.string :title, null: false, limit: 255
      t.text :description
      t.integer :status, null: false, default: 0
      t.date :due_date

      t.timestamps
    end
  end
end
