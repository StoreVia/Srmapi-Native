package com.srmapi.files

import android.content.ContentValues
import android.content.Context
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.provider.MediaStore
import androidx.annotation.RequiresApi
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.File
import java.io.IOException

class FilesModule : Module() {
  private val context get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  override fun definition() = ModuleDefinition {
    Name("SrmapiFiles")

    AsyncFunction("saveToDownloads") { uri: String, name: String, type: String ->
      if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) return@AsyncFunction false
      save(context, uri, name, type)
      true
    }
  }

  @RequiresApi(Build.VERSION_CODES.Q)
  private fun save(context: Context, uri: String, name: String, type: String) {
    val resolver = context.contentResolver
    val source = File(Uri.parse(uri).path ?: throw IOException("No file"))
    val values = ContentValues().apply {
      put(MediaStore.MediaColumns.DISPLAY_NAME, name)
      put(MediaStore.MediaColumns.MIME_TYPE, type)
      put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS)
      put(MediaStore.MediaColumns.IS_PENDING, 1)
    }
    val saved = resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values) ?: throw IOException("No place to save")
    try {
      val output = resolver.openOutputStream(saved) ?: throw IOException("Cannot write")
      output.use { target -> source.inputStream().use { it.copyTo(target) } }
      resolver.update(saved, ContentValues().apply { put(MediaStore.MediaColumns.IS_PENDING, 0) }, null, null)
    } catch (error: Exception) {
      resolver.delete(saved, null, null)
      throw error
    }
  }
}